/**
 * Stripe webhook for the membership product line:
 *
 *   • Membership ($99/yr founder or $129/yr standard, recurring subscription)
 *
 * Events handled:
 *   - checkout.session.completed         → provision user + send welcome email
 *   - customer.subscription.created      → upsert subscriptions row
 *   - customer.subscription.updated      → update subscriptions row
 *   - customer.subscription.deleted      → mark subscriptions row canceled
 *   - customer.subscription.trial_will_end → "trial ends in 3 days" email
 *   - invoice.paid                       → extend currentPeriodEnd on renewal
 *   - invoice.payment_failed             → "update your payment" email, once per invoice
 *
 * Free trial lifecycle (status 'trialing'):
 *   - signup  → trial welcome email + Kit tag 'trial-member'
 *   - convert → Stripe flips status to 'active'; we swap Kit tags to 'member'
 *   - cancel  → periodEnd forced to now (access drops immediately) + Kit tag
 *               'trial-canceled' (the win-back segment)
 *
 * Every other event is logged + acknowledged so Stripe stops retrying.
 *
 * On checkout.session.completed we:
 *   1. Look up or create a Clerk user by the buyer's email (via @clerk/backend)
 *   2. Upsert a `users` row linking clerkId + stripeCustomerId + email
 *   3. For Membership: a customer.subscription.created event will follow within
 *      seconds and upsert the subscriptions row
 *   4. Generate a Clerk sign-in token (magic link) and send the welcome email
 *      via Resend
 */

import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { getClerk, findOrCreateClerkUser, generateSignInUrl, upsertUser } from '@/lib/member-provision';
import { db } from '@/lib/db';
import { users, subscriptions, stripeEvents, sentEmails, exitSurveys, mapPurchases, accessGrants } from '@/lib/db/schema';
import { eq, and, ne, gt, desc } from 'drizzle-orm';
import { EXIT_REASON_FRESH_MS, exitReasonLabel } from '@/lib/exit-reasons';
import { subscribeAndTag, applyAndRemoveTags } from '@/lib/convertkit';
import { metaMatchFromMetadata, sendMetaEvent } from '@/lib/meta-capi';
import { COOP_OFFER } from '@/lib/coop-offer';
import { HOLIDAY_PASS, isHolidayPassCode } from '@/lib/holiday-pass';
import { offerFirstYearPrice } from '@/lib/offer-price';
import { PROGRAM_OFFER } from '@/lib/program-offer';
import {
  sendMembershipWelcomeEmail,
  sendAbandonedCheckoutMembershipEmail,
  sendTrialEndingEmail,
  sendMembershipConvertedEmail,
  sendTrialCanceledEmail,
  sendPaymentFailedEmail,
  sendMembershipCancellationScheduledEmail,
  sendSkillsMapDeliveryEmail,
  sendGiftReceiptEmail,
  sendOwnerAlertEmail,
} from '@/lib/resend';
import { grantAccess } from '@/lib/access-grants';
import { handleProgramPurchase, handleProgramRefund, isProgramMetadata, PROGRAM_REPLACED_TRIAL } from '@/lib/program-purchase';
import { GIFT_MONTHS, deliveryMoment } from '@/lib/gift';
import {
  MAP_FILES,
  makeDownloadToken,
  downloadUrl,
  filesFor,
  ownerOfferEndsAt,
} from '@/lib/skills-map';
import type Stripe from 'stripe';

/**
 * The reason this person picked on the in-site cancel page, if they did so
 * within the last day. Used to skip the email survey and to name the reason
 * in the owner alert. Never throws.
 */
async function recentExitReason(email: string): Promise<string | undefined> {
  try {
    const rows = await db
      .select({ reason: exitSurveys.reason })
      .from(exitSurveys)
      .where(
        and(
          eq(exitSurveys.email, email.toLowerCase()),
          gt(exitSurveys.reasonAt, new Date(Date.now() - EXIT_REASON_FRESH_MS)),
        ),
      )
      .orderBy(desc(exitSurveys.reasonAt))
      .limit(1);
    return rows[0]?.reason ?? undefined;
  } catch {
    return undefined;
  }
}

function reasonLine(reason: string | undefined): string | null {
  return reason ? `Reason picked on the cancel page: ${exitReasonLabel(reason) ?? reason}` : null;
}

/**
 * Create an exit-survey row for a cancellation email. Its uuid becomes the
 * opaque token in the email's one-tap reason links (no email address in
 * URLs). Best-effort: on failure the email simply omits the survey block.
 */
async function createExitSurvey(
  email: string,
  kind: 'trial-cancel' | 'member-cancel',
  plan: 'annual' | 'monthly',
): Promise<string | undefined> {
  // Already answered on the cancel page (/account/cancel) moments ago: don't
  // ask the same question again in the email.
  if (await recentExitReason(email)) return undefined;
  try {
    const rows = await db
      .insert(exitSurveys)
      .values({ email, kind, plan })
      .returning({ id: exitSurveys.id });
    return rows[0]?.id;
  } catch (err) {
    console.warn('[webhook] exit-survey row failed (email will omit survey):', err);
    return undefined;
  }
}

/**
 * Owner heads-up email (signup, conversion, cancel, Skills Map sale), sent
 * once per `key`. Stripe retries webhooks and two events can describe the
 * same moment, so the send is claimed in `sent_emails` first, the same way
 * sendTrialCanceledOnce dedupes. Never throws: a missed alert must not fail
 * the webhook.
 */
async function notifyOwnerOnce(key: string, subject: string, lines: (string | null)[]) {
  const kind = `owner_alert:${key}`;
  let claimId: string | undefined;
  try {
    const already = await db
      .select({ id: sentEmails.id })
      .from(sentEmails)
      .where(and(eq(sentEmails.email, 'owner'), eq(sentEmails.kind, kind)))
      .limit(1);
    if (already.length > 0) return;
    const claimed = await db
      .insert(sentEmails)
      .values({ email: 'owner', kind })
      .returning({ id: sentEmails.id });
    claimId = claimed[0]?.id;
    const result = await sendOwnerAlertEmail({ subject, text: lines.filter((l) => l !== null).join('\n') });
    if (result?.error) throw new Error(result.error.message);
  } catch (err) {
    console.error('[webhook] owner alert failed:', key, err);
    if (claimId) {
      await db.delete(sentEmails).where(eq(sentEmails.id, claimId)).catch(() => {});
    }
  }
}

function planLabel(plan: 'annual' | 'monthly', offer?: string): string {
  const base = plan === 'monthly' ? 'Monthly ($15/month)' : 'Yearly';
  return offer ? `${base}, offer: ${offer}` : base;
}

function shortDate(d: Date): string {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * Send the trial-canceled confirmation at most once per subscription.
 * Two webhook paths can fire it (cancel scheduled mid-trial, and the
 * deletion when the trial ends), so the send is claimed in `sent_emails`
 * under a per-subscription kind first. A failed send releases the claim so
 * the next event can retry.
 */
async function sendTrialCanceledOnce(
  user: { email: string; clerkId: string | null },
  subscriptionId: string,
  priceId: string | null | undefined,
) {
  const kind = `trial_canceled:${subscriptionId}`;
  {
    const { planForPriceId } = await import('@/lib/stripe-prices');
    await notifyOwnerOnce(`trial_cancel:${subscriptionId}`, `Trial canceled: ${user.email}`, [
      'A free trial was canceled. They will not be charged.',
      '',
      `Email: ${user.email}`,
      `Plan: ${planLabel(planForPriceId(priceId))}`,
      reasonLine(await recentExitReason(user.email)),
    ]);
  }
  let claimId: string | undefined;
  try {
    const already = await db
      .select({ id: sentEmails.id })
      .from(sentEmails)
      .where(and(eq(sentEmails.email, user.email), eq(sentEmails.kind, kind)))
      .limit(1);
    if (already.length > 0) return;
    const claimed = await db
      .insert(sentEmails)
      .values({ email: user.email, kind })
      .returning({ id: sentEmails.id });
    claimId = claimed[0]?.id;

    const { planForPriceId } = await import('@/lib/stripe-prices');
    const plan = planForPriceId(priceId);
    const firstName = await firstNameForClerkId(user.clerkId);
    const surveyToken = await createExitSurvey(user.email, 'trial-cancel', plan);
    // Resend reports failures in the result instead of throwing.
    const result = await sendTrialCanceledEmail({ to: user.email, firstName, plan, surveyToken });
    if (result?.error) throw new Error(result.error.message);
    console.log(`[webhook] sent trial-canceled email to ${user.email}`);
  } catch (err) {
    console.error('[webhook] trial-canceled email failed:', err);
    if (claimId) {
      await db.delete(sentEmails).where(eq(sentEmails.id, claimId)).catch(() => {});
    }
  }
}

/**
 * A renewal or trial-conversion charge was declined. Stripe retries on its
 * own schedule and the subscription sits in 'past_due', which has no access
 * (see lib/access.ts) until a payment succeeds. We send one friendly "update
 * your payment" email per invoice, not one per retry, linking to Stripe's
 * hosted invoice page so they can pay with a new card without signing in.
 */
async function handlePaymentFailed(inv: Stripe.Invoice) {
  // A Reason to Learn second payment: tell Amelie instead of sending the
  // membership "payment failed" email. Stripe keeps retrying on its own.
  // (Newer Stripe API versions moved it under parent.subscription_details.)
  const invAny = inv as Stripe.Invoice & {
    subscription?: string | Stripe.Subscription | null;
    parent?: { subscription_details?: { subscription?: string | null } | null } | null;
  };
  const failedSubRef = invAny.subscription || invAny.parent?.subscription_details?.subscription || null;
  if (failedSubRef) {
    try {
      const failedSub = await stripe.subscriptions.retrieve(typeof failedSubRef === 'string' ? failedSubRef : failedSubRef.id);
      if (isProgramMetadata(failedSub.metadata)) {
        await sendOwnerAlertEmail({
          subject: 'A Reason to Learn: a second payment failed',
          text: `The second payment for ${inv.customer_email || 'a family'} failed (invoice ${inv.id}). Stripe will retry. Their payment page: ${inv.hosted_invoice_url || 'see Stripe'}`,
        }).catch(() => {});
        return;
      }
    } catch (err) {
      console.warn('[webhook] payment_failed program check:', err);
    }
  }
  const customerId = typeof inv.customer === 'string' ? inv.customer : inv.customer?.id;
  if (!customerId || !inv.id || !inv.hosted_invoice_url) {
    console.warn('[webhook] payment_failed without customer/invoice url:', inv.id);
    return;
  }
  const userRows = await db
    .select()
    .from(users)
    .where(eq(users.stripeCustomerId, customerId))
    .limit(1);
  const user = userRows[0];
  if (!user) {
    console.warn('[webhook] payment_failed for unknown customer:', customerId);
    return;
  }

  const kind = `payment_failed:${inv.id}`;
  let claimId: string | undefined;
  try {
    const already = await db
      .select({ id: sentEmails.id })
      .from(sentEmails)
      .where(and(eq(sentEmails.email, user.email), eq(sentEmails.kind, kind)))
      .limit(1);
    if (already.length > 0) return;
    const claimed = await db
      .insert(sentEmails)
      .values({ email: user.email, kind })
      .returning({ id: sentEmails.id });
    claimId = claimed[0]?.id;

    const amount = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: (inv.currency || 'usd').toUpperCase(),
      minimumFractionDigits: inv.amount_due % 100 === 0 ? 0 : 2,
    }).format(inv.amount_due / 100);
    const firstName = await firstNameForClerkId(user.clerkId);
    const result = await sendPaymentFailedEmail({
      to: user.email,
      firstName,
      amount,
      payUrl: inv.hosted_invoice_url,
    });
    if (result?.error) throw new Error(result.error.message);
    console.log(`[webhook] sent payment-failed email to ${user.email} (${inv.id})`);
  } catch (err) {
    console.error('[webhook] payment-failed email failed:', err);
    if (claimId) {
      await db.delete(sentEmails).where(eq(sentEmails.id, claimId)).catch(() => {});
    }
  }
}

/** Best-effort Clerk firstName lookup for email personalization. */
async function firstNameForClerkId(clerkId: string | null): Promise<string | undefined> {
  try {
    const clerk = getClerk();
    if (clerk && clerkId) {
      const u = await clerk.users.getUser(clerkId);
      return u.firstName || undefined;
    }
  } catch {
    /* name is a nice-to-have */
  }
  return undefined;
}

/**
 * Skills Map one-time purchase (payment mode). Account-free on purpose: no
 * Clerk user, no member tier, no member Kit tags. Records the purchase,
 * emails the download links, tags the buyer for the follow-up sequence, and
 * reports the Purchase to Meta. Idempotent on the session id.
 */
async function handleSkillsMapPurchase(session: Stripe.Checkout.Session) {
  if (session.payment_status !== 'paid') {
    console.log('[webhook] skills map session not paid, ignoring:', session.id);
    return;
  }
  const email = (session.customer_details?.email || session.customer_email || '').toLowerCase();
  if (!email) {
    console.error('[webhook] skills map session without email:', session.id);
    return;
  }
  const bonus = session.metadata?.bonus === '1';
  const firstName = session.customer_details?.name?.trim().split(/\s+/)[0] || undefined;

  const inserted = await db
    .insert(mapPurchases)
    .values({ email, stripeSessionId: session.id, amountCents: session.amount_total ?? 0, bonus })
    .onConflictDoNothing({ target: mapPurchases.stripeSessionId })
    .returning({ createdAt: mapPurchases.createdAt });
  if (inserted.length === 0) {
    console.log('[webhook] skills map purchase already recorded:', session.id);
    return;
  }

  await notifyOwnerOnce(`map_sale:${session.id}`, `Skills Map sold: ${email}`, [
    'Someone just bought the Future-Ready Skills Map.',
    '',
    `Name: ${session.customer_details?.name?.trim() || '(no name)'}`,
    `Email: ${email}`,
    `Paid: $${((session.amount_total ?? 0) / 100).toFixed(2)} ${(session.currency || 'usd').toUpperCase()}`,
    bonus ? 'Bought from the free course (gets the Directions Challenge bonus).' : null,
  ]);

  const origin = (process.env.NEXT_PUBLIC_URL || 'https://anywherelearning.co').replace(/\/$/, '');
  const token = makeDownloadToken(session.id, bonus);
  const endsLabel = ownerOfferEndsAt(inserted[0].createdAt).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    timeZone: 'America/Los_Angeles',
  });

  try {
    await sendSkillsMapDeliveryEmail({
      to: email,
      firstName,
      bonus,
      files: filesFor(bonus).map((k) => ({ label: MAP_FILES[k].label, url: downloadUrl(origin, token, k) })),
      offerUrl: `${origin}/map-offer`,
      offerEndsLabel: endsLabel,
    });
  } catch (err) {
    console.error('[webhook] skills map delivery email failed:', err);
  }

  try {
    await applyAndRemoveTags(email, {
      add: ['skills-map-buyer', ...(bonus ? ['skills-map-course-bonus'] : [])],
    });
  } catch (err) {
    console.error('[webhook] skills map kit tag failed:', err);
  }

  await sendMetaEvent({
    eventName: 'Purchase',
    eventId: session.id,
    sourceUrl: `${origin}/skills-map/thanks`,
    userData: { email, firstName, ...metaMatchFromMetadata(session.metadata) },
    customData: {
      value: (session.amount_total ?? 0) / 100,
      currency: (session.currency || 'usd').toUpperCase(),
      content_name: 'skills-map',
    },
  });

  console.log(`[webhook] skills map purchase recorded for ${email} (bonus=${bonus})`);
}

/**
 * Gift membership purchase (payment mode, from /gift). The buyer paid; the
 * recipient gets an access grant: now, or on the chosen date via the daily
 * cron. The buyer gets a receipt with a printable gift card. Idempotent on the
 * session id (unique on access_grants.stripe_session_id).
 */
async function handleGiftPurchase(session: Stripe.Checkout.Session) {
  if (session.payment_status !== 'paid') {
    console.log('[webhook] gift session not paid, ignoring:', session.id);
    return;
  }
  const md = session.metadata || {};
  const buyerEmail = (session.customer_details?.email || session.customer_email || '').toLowerCase();
  const buyerFirstName = session.customer_details?.name?.trim().split(/\s+/)[0] || undefined;
  const recipientEmail = (md.recipient_email || '').toLowerCase();
  if (!recipientEmail) {
    console.error('[webhook] gift session without recipient:', session.id);
    await sendOwnerAlertEmail({
      subject: 'Gift paid but no recipient email',
      text: `Stripe session ${session.id} (buyer ${buyerEmail}) has no recipient email. Grant it by hand at /admin/grants.`,
    }).catch(() => {});
    return;
  }
  // Re-validated here: a date that has since passed (slow payment) delivers now.
  const startsOn = deliveryMoment(md.deliver_on) ?? undefined;

  const result = await grantAccess({
    email: recipientEmail,
    months: GIFT_MONTHS,
    source: 'gift',
    firstName: md.recipient_name || undefined,
    giftFrom: md.gift_from || undefined,
    giftMessage: md.gift_message || undefined,
    note: `Gift from ${buyerEmail}`,
    startsOn,
    buyerEmail,
    stripeSessionId: session.id,
    allowWhilePaying: true,
  });
  if (!result.ok) {
    if (result.error.includes('already created')) {
      console.log('[webhook] gift already granted:', session.id);
      return;
    }
    console.error('[webhook] gift grant failed:', session.id, result.error);
    await sendOwnerAlertEmail({
      subject: 'Gift paid but the grant failed',
      text: `Stripe session ${session.id}: ${buyerEmail} paid a gift for ${recipientEmail}, but the grant failed (${result.error}). Grant it by hand at /admin/grants.`,
    }).catch(() => {});
    return;
  }
  if (result.warning) {
    await sendOwnerAlertEmail({
      subject: 'Gift for someone who already pays',
      text: `${buyerEmail} gifted a membership to ${recipientEmail}. ${result.warning}`,
    }).catch(() => {});
  }

  const origin = (process.env.NEXT_PUBLIC_URL || 'https://anywherelearning.co').replace(/\/$/, '');
  if (buyerEmail) {
    try {
      await sendGiftReceiptEmail({
        to: buyerEmail,
        firstName: buyerFirstName,
        recipientName: md.recipient_name || 'the family',
        recipientEmail,
        deliverAt: result.scheduled ? result.startsAt.toISOString() : undefined,
        cardUrl: `${origin}/gift/card/${result.grantId}`,
        amountLabel: `$${((session.amount_total ?? 0) / 100).toFixed(2).replace(/\.00$/, '')}`,
      });
    } catch (err) {
      console.error('[webhook] gift receipt email failed:', err);
    }
    try {
      await applyAndRemoveTags(buyerEmail, { add: ['gift-buyer'] });
    } catch (err) {
      console.error('[webhook] gift buyer kit tag failed:', err);
    }
  }

  await sendMetaEvent({
    eventName: 'Purchase',
    eventId: session.id,
    sourceUrl: `${origin}/gift/thanks`,
    userData: { email: buyerEmail, firstName: buyerFirstName, ...metaMatchFromMetadata(session.metadata) },
    customData: {
      value: (session.amount_total ?? 0) / 100,
      currency: (session.currency || 'usd').toUpperCase(),
      content_name: 'gift-membership',
    },
  });

  console.log(`[webhook] gift granted: ${buyerEmail} -> ${recipientEmail} (scheduled=${result.scheduled})`);
}

/** Handle a successful membership Checkout session. */
async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  // One-time Skills Map purchases take their own, account-free path.
  if (session.metadata?.kind === 'skills-map') {
    await handleSkillsMapPurchase(session);
    return;
  }
  // Gift memberships: the payer isn't the member, so no Clerk user for them.
  if (session.metadata?.kind === 'gift') {
    await handleGiftPurchase(session);
    return;
  }
  // A Reason to Learn (group program): its own seat + grant path.
  if (isProgramMetadata(session.metadata)) {
    await handleProgramPurchase(session);
    return;
  }
  if (session.payment_status !== 'paid' && session.mode !== 'subscription') {
    console.log('[webhook] session not paid, ignoring:', session.id);
    return;
  }

  const email = session.customer_details?.email?.toLowerCase() || session.customer_email?.toLowerCase();
  if (!email) {
    console.error('[webhook] no email on session:', session.id);
    return;
  }

  const fullName = session.customer_details?.name?.trim() || '';
  const nameParts = fullName.split(/\s+/);
  const firstName = nameParts[0] || undefined;
  const lastName = nameParts.slice(1).join(' ') || undefined;
  const stripeCustomerId =
    typeof session.customer === 'string' ? session.customer : session.customer?.id;

  // 1. Find or create Clerk user — also backfills firstName/lastName from
  //    Stripe checkout name if the existing Clerk profile was created earlier
  //    without one (e.g. via magic-link sign-up that didn't collect a name).
  const clerkUser = await findOrCreateClerkUser(email, firstName, lastName);
  if (!clerkUser) {
    console.error('[webhook] could not provision Clerk user for', email);
    return;
  }

  // 2. Upsert into our DB
  const userId = await upsertUser({
    clerkId: clerkUser.id,
    email,
    stripeCustomerId,
  });

  // 2b. If this was a subscription checkout, pull the subscription that Stripe
  // just created and upsert it. Stripe fires customer.subscription.created
  // BEFORE checkout.session.completed, so the subscription event arrived when
  // no user row existed yet and would have been ignored. Now we have a user
  // row, so we can reliably attach the subscription here.
  let isFounder = false;
  let plan: 'annual' | 'monthly' = 'annual';
  let isTrial = false;
  let trialEndsAt: Date | null = null;
  let isFirstMembership = false;
  // Plan price in dollars, for the Meta conversion value. A trial's
  // amount_total is $0, so read the price off the subscription instead.
  let planValueUsd: number | null = null;
  if (session.subscription) {
    try {
      const subId = typeof session.subscription === 'string' ? session.subscription : session.subscription.id;
      // First membership = no OTHER subscription row exists for this user.
      // Checked before the upsert (and excluding this sub id, in case the
      // customer.subscription.created event raced us) so returning members
      // don't get a second welcome email.
      try {
        const prior = await db
          .select({ id: subscriptions.id })
          .from(subscriptions)
          .where(
            and(eq(subscriptions.userId, userId), ne(subscriptions.stripeSubscriptionId, subId)),
          )
          .limit(1);
        isFirstMembership = prior.length === 0;
      } catch (err) {
        console.warn('[webhook] prior-subscription check failed:', err);
      }
      const sub = await stripe.subscriptions.retrieve(subId);
      await upsertSubscriptionFromStripe(sub);
      // Founder status is determined by the Stripe Price ID the user actually
      // paid — not the IS_FOUNDER_PHASE flag at lookup time. This way founders
      // stay tagged as founders even after the cap flips.
      const priceId = sub.items.data[0]?.price.id;
      const { STRIPE_PRICES, planForPriceId } = await import('@/lib/stripe-prices');
      isFounder = priceId === STRIPE_PRICES.MEMBERSHIP_FOUNDER;
      plan = planForPriceId(priceId);
      isTrial = sub.status === 'trialing';
      if (isTrial && sub.trial_end) trialEndsAt = new Date(sub.trial_end * 1000);
      const unitAmount = sub.items.data[0]?.price.unit_amount;
      if (typeof unitAmount === 'number') planValueUsd = unitAmount / 100;
    } catch (err) {
      console.error('[webhook] failed to attach subscription:', err);
    }
  }

  // 2c. Stash tier + founder flag in Clerk publicMetadata so the SiteHeader
  //     badge can read it client-side without an extra DB query on every page.
  try {
    const clerk = getClerk();
    if (clerk) {
      await clerk.users.updateUserMetadata(clerkUser.id, {
        publicMetadata: { tier: 'member', founder: isFounder },
      });
    }
  } catch (err) {
    console.warn('[webhook] could not write tier metadata:', err);
  }

  // 3. Welcome email, sent on the user's FIRST subscription — NOT on
  //    Clerk-account creation, because the trial flow has people create their
  //    account on /sign-up BEFORE checkout, which would skip the email for
  //    every trial signup.
  if (isFirstMembership) {
    try {
      // New members land on the onboarding quiz, not the library: it adds their
      // kids and builds each explorer, so the map opens populated with a first
      // stop already picked. FirstRunRedirect would bounce them there from
      // /account anyway; going direct skips the extra hop.
      const signInUrl = await generateSignInUrl(clerkUser.id, '/account/welcome');
      await sendMembershipWelcomeEmail({
        to: email,
        firstName,
        signInUrl,
        // Use the per-buyer founder flag derived from their actual
        // Stripe Price ID (line ~205), NOT the global IS_FOUNDER_PHASE.
        // Guarantees the email reflects the rate they actually paid,
        // even if the cap flipped between checkout and email send.
        isFounderPhase: isFounder,
        // Trial signups get "your trial ends on X" framing instead of
        // a payment receipt vibe, since they haven't been charged yet.
        isTrial,
        trialEndsAt: trialEndsAt?.toISOString(),
        // Monthly members get "$15 a month" wording instead of the annual copy.
        plan,
        // Offer checkouts (fall, map owner) show their discounted first year.
        firstYearPrice: offerFirstYearPrice(session.metadata?.offer, isFounder),
      });
    } catch (err) {
      console.error('[webhook] welcome email failed:', err);
    }
  }

  // 3b. Owner heads-up: a new trial or member just signed up.
  if (session.subscription) {
    const subId = typeof session.subscription === 'string' ? session.subscription : session.subscription.id;
    const who = [firstName, lastName].filter(Boolean).join(' ') || '(no name)';
    const referredBy = session.custom_fields
      ?.find((f) => f.key === 'referred_by')
      ?.text?.value?.trim();
    await notifyOwnerOnce(
      `signup:${subId}`,
      isTrial ? `New free trial: ${who}` : `New member: ${who}`,
      [
        isTrial ? 'Someone just started a free trial.' : 'Someone just joined as a paying member.',
        '',
        `Name: ${who}`,
        `Email: ${email}`,
        `Plan: ${planLabel(plan, session.metadata?.offer)}`,
        isTrial && trialEndsAt ? `Trial ends: ${shortDate(trialEndsAt)}` : null,
        isFirstMembership ? null : 'Returning: they had a membership before.',
        referredBy
          ? `Referred by: ${referredBy} (add their free month at /admin/grants once this person is a paying member)`
          : null,
      ],
    );
  }

  // 4. Kit tags — segment members so we can run member-only broadcasts,
  //    founder-only perks, etc. Applied for every successful checkout (not
  //    gated on clerkUser.created because the tag should land even when an
  //    existing Clerk user buys).
  try {
    // Trial signups get 'trial-member'. They convert to 'member' when the
    // first real invoice is paid (handled in upsertSubscriptionFromStripe).
    // The founder tag lands at signup either way: the spot is locked then.
    const tags = [isTrial ? 'trial-member' : 'member', ...(isFounder ? ['founder'] : [])];
    // Removing any prior 'lapsed-member' or 'refunded' tag handles the
    // "former member who returns" case cleanly.
    await applyAndRemoveTags(email, {
      add: tags,
      remove: ['lapsed-member', 'refunded', 'member-canceled', 'trial-canceled', 'checkout-abandoned'],
    });
  } catch (err) {
    console.error('[webhook] kit tag failed:', err);
  }

  // 5. Meta Conversions API. Mirrors the StartTrial / Purchase the success
  //    page fires from the browser, using the session id as the shared event
  //    id so Meta keeps one copy. The server copy lands even when the buyer's
  //    ad blocker ate the pixel, which is what makes the ads optimizable.
  //    This request came from Stripe, so the buyer's IP / user agent / fbc /
  //    fbp come from the session metadata, parked there at checkout creation.
  {
    const value =
      planValueUsd ?? (typeof session.amount_total === 'number' ? session.amount_total / 100 : 0);
    await sendMetaEvent({
      eventName: isTrial ? 'StartTrial' : 'Purchase',
      eventId: session.id,
      sourceUrl: `${process.env.NEXT_PUBLIC_URL || 'https://anywherelearning.co'}/checkout/success`,
      userData: {
        email,
        firstName,
        lastName,
        externalId: stripeCustomerId,
        ...metaMatchFromMetadata(session.metadata),
      },
      customData: {
        value,
        currency: (session.currency || 'usd').toUpperCase(),
        content_name: `membership-${plan}`,
        ...(isTrial ? { predicted_ltv: value } : {}),
      },
    });
  }

  console.log(`[webhook] provisioned member for ${email} (clerk: ${clerkUser.id})`);
}

/**
 * Handle a Stripe Checkout session that expired without payment. Sends a
 * friendly "you started signing up but didn't finish" email IF we have
 * the visitor's email (Stripe Checkout collects it before card entry).
 *
 * Important guard: skip sending if the session belongs to someone who is
 * already a member — that would be confusing ("you already bought this").
 * Stripe sets `customer_details.email` once the form is submitted, even on
 * expiry, so we use that as the lookup key.
 */
async function handleCheckoutExpired(session: Stripe.Checkout.Session) {
  // The membership "I held your spot" flow doesn't apply to the Skills Map.
  if (session.metadata?.kind === 'skills-map' || session.metadata?.kind === 'gift' || isProgramMetadata(session.metadata)) return;
  const email = (
    session.customer_details?.email ||
    session.customer_email ||
    ''
  ).toLowerCase();
  if (!email) {
    console.log('[webhook] checkout expired without email — skipping');
    return;
  }

  // Skip if we already provisioned this email (don't bug existing members).
  try {
    const rows = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    const existing = rows[0];
    if (existing) {
      const subs = await db
        .select({ status: subscriptions.status })
        .from(subscriptions)
        .where(eq(subscriptions.userId, existing.id))
        .limit(1);
      if (subs.some((s) => s.status === 'active' || s.status === 'trialing')) {
        console.log(`[webhook] checkout expired for ${email} — already a member, skipping`);
        return;
      }
    }
  } catch (err) {
    console.error('[webhook] expired-checkout DB lookup failed:', err);
    // Continue anyway — better to send a possibly-redundant email than miss it.
  }

  // Kit: mark them as a checkout abandoner so a Kit automation can follow up
  // (the Resend "I held your spot" email below is a one-off). Applied before
  // the email throttle on purpose: the tag is idempotent and should land even
  // when the email is skipped. Removed again in the completed-checkout handler.
  try {
    const offer = session.metadata?.offer;
    await applyAndRemoveTags(email, {
      add: ['checkout-abandoned', ...(offer ? [`offer:${offer}`] : [])],
    });
  } catch (err) {
    console.error('[webhook] checkout-abandoned kit tag failed:', err);
  }

  // Pull the recovery URL Stripe generates when `after_expiration.recovery`
  // is enabled on the session. Falls back to the join page.
  const recoveryUrl =
    (session.after_expiration?.recovery as { url?: string } | undefined)?.url ||
    `${process.env.NEXT_PUBLIC_URL || 'https://anywherelearning.co'}/#membership`;

  const firstName = session.customer_details?.name?.trim().split(/\s+/)[0] || undefined;

  // Per-recipient throttle: starting checkout N times yields N distinct
  // `checkout.session.expired` events, each a legitimate (non-duplicate) event.
  // Without this guard a hesitant prospect who retries a few times gets a stack
  // of identical "I held your spot" emails. Only send once per address per
  // window. Best-effort: if the DB is unreachable we send anyway (same posture
  // as the event idempotency check — better a rare dupe than a dropped nudge).
  const ABANDONED_THROTTLE_DAYS = 7;
  try {
    const since = new Date(Date.now() - ABANDONED_THROTTLE_DAYS * 24 * 60 * 60 * 1000);
    const recent = await db
      .select({ id: sentEmails.id })
      .from(sentEmails)
      .where(
        and(
          eq(sentEmails.email, email),
          eq(sentEmails.kind, 'abandoned_checkout'),
          gt(sentEmails.sentAt, since),
        ),
      )
      .limit(1);
    if (recent.length > 0) {
      console.log(`[webhook] abandoned-checkout email already sent to ${email} within ${ABANDONED_THROTTLE_DAYS}d — skipping`);
      return;
    }
  } catch (err) {
    console.warn('[webhook] abandoned-checkout throttle check failed, sending anyway:', err);
  }

  try {
    // For abandoned checkouts we don't have a price ID yet (no completed
    // purchase). Use the runtime helper — it tells the user whether the
    // founder rate is STILL available when they come back to finish.
    // Also compute the live spots-left count so the email's founder
    // banner can show a real "X spots left" stamp instead of fake urgency.
    const { isFounderPhaseOpen, getActiveMemberCount, FOUNDER_CAP } = await import('@/lib/membership');
    const [founderStillOpen, activeCount] = await Promise.all([
      isFounderPhaseOpen(),
      getActiveMemberCount(),
    ]);
    const spotsLeft = founderStillOpen
      ? Math.max(0, FOUNDER_CAP - activeCount)
      : undefined;
    // The plan the visitor had in their cart, stamped on the session at
    // creation. Sessions created before the monthly plan existed have no
    // plan key and correctly fall back to annual.
    const plan = session.metadata?.plan === 'monthly' ? ('monthly' as const) : ('annual' as const);
    // The offer that was in their cart, so the email quotes the price they
    // saw. Co-op codes carry the founder price even after the phase closes.
    // The holiday pass is the exception: once its 48 hours are over the price
    // is gone, so the email drops it and links to a normal trial. While it's
    // open, link to /holiday, which always opens a fresh checkout with it.
    const base = process.env.NEXT_PUBLIC_URL || 'https://anywherelearning.co';
    const isHolidayPass = session.metadata?.coop_code === HOLIDAY_PASS.code;
    const holidayOpen = isHolidayPassCode(session.metadata?.coop_code);
    const offer = isHolidayPass && !holidayOpen ? undefined : session.metadata?.offer;
    const isFounder = founderStillOpen || offer === COOP_OFFER.slug;
    await sendAbandonedCheckoutMembershipEmail({
      to: email,
      firstName,
      isFounderPhase: isFounder,
      resumeUrl: isHolidayPass
        ? holidayOpen
          ? `${base}/holiday`
          : `${base}/start-trial?plan=annual`
        : recoveryUrl,
      spotsLeft,
      plan,
      firstYearPrice: plan === 'annual' ? offerFirstYearPrice(offer, isFounder) : undefined,
      ...(holidayOpen && {
        holidayPass: {
          // $0 checkouts are trials; a repeat trialer pays at checkout.
          freeDays: session.amount_total === 0 ? HOLIDAY_PASS.trialDays : undefined,
        },
      }),
    });
    console.log(`[webhook] sent abandoned-checkout email to ${email}`);
    // Record the send so retries/other expired sessions for this address stay
    // throttled. Only logged after a successful send, so a send failure above
    // leaves the address eligible for the next attempt.
    try {
      await db.insert(sentEmails).values({ email, kind: 'abandoned_checkout' });
    } catch (logErr) {
      console.warn('[webhook] failed to record abandoned-checkout send:', logErr);
    }
  } catch (err) {
    console.error('[webhook] abandoned-checkout email failed:', err);
  }
}

/**
 * Handle a refunded Stripe charge. Revokes access for the buyer so a refund
 * actually means they lose what they bought (Stripe doesn't do this on its own
 * — refund and cancel are separate operations there by design).
 *
 *   - Subscription invoice refund → cancel the subscription immediately
 *     in Stripe (which fires `customer.subscription.deleted` → our DB row
 *     gets marked canceled → the access tier lookup drops the user to guest)
 *
 * Skips partial refunds (`charge.refunded === false`, only `amount_refunded`
 * partial) — those are usually goodwill gestures, not "give it all back."
 */
async function handleChargeRefunded(charge: Stripe.Charge) {
  // Only act on FULLY refunded charges.
  if (!charge.refunded || charge.amount_refunded < charge.amount) {
    console.log(
      `[webhook] partial refund on ${charge.id} (${charge.amount_refunded}/${charge.amount}) — skipping access revocation`,
    );
    return;
  }

  // Case 1: charge is tied to an invoice → it's a subscription payment.
  // Cancel the subscription now. The cancellation triggers
  // customer.subscription.deleted, which our other handler picks up to
  // update our DB row.
  if (charge.invoice) {
    try {
      const invoiceId = typeof charge.invoice === 'string' ? charge.invoice : charge.invoice.id;
      const invoice = await stripe.invoices.retrieve(invoiceId);
      const subscriptionId = (invoice as Stripe.Invoice & { subscription?: string | Stripe.Subscription })
        .subscription;
      if (subscriptionId) {
        const subId = typeof subscriptionId === 'string' ? subscriptionId : subscriptionId.id;
        // A Reason to Learn 2-payment plan: not a membership.
        const pre = await stripe.subscriptions.retrieve(subId);
        if (isProgramMetadata(pre.metadata)) {
          await handleProgramRefund({ subscriptionId: subId });
          return;
        }
        const sub = await stripe.subscriptions.cancel(subId, {
          invoice_now: false,
          prorate: false,
        });
        console.log(`[webhook] cancelled subscription ${subId} after refund (status=${sub.status})`);
        await upsertSubscriptionFromStripe(sub);
        // Stripe's `cancel` leaves `current_period_end` at the original
        // future date — fine for "cancel at period end" semantics, but for
        // a REFUND we want access to drop immediately. Override the DB
        // row to set periodEnd = now so the access tier check fails right
        // away (it grants access when canceled AND periodEnd > now).
        await db
          .update(subscriptions)
          .set({ currentPeriodEnd: new Date(), updatedAt: new Date() })
          .where(eq(subscriptions.stripeSubscriptionId, subId));

        // Kit: mark this buyer as refunded, drop their member/founder tags
        // so they fall out of any active-member broadcasts.
        const refundEmail = (charge.billing_details?.email || '').toLowerCase();
        if (refundEmail) {
          try {
            await applyAndRemoveTags(refundEmail, {
              add: ['refunded'],
              remove: ['member', 'founder', 'member-canceled'],
            });
          } catch (err) {
            console.warn('[webhook] kit refund tagging failed:', err);
          }
        }
      }
    } catch (err) {
      console.error('[webhook] failed to cancel subscription after refund:', err);
    }
    return;
  }

  // Non-invoice charges: a gift membership (revoke its grant) or the Skills
  // Map (an instant download, nothing to revoke).
  const piId = typeof charge.payment_intent === 'string' ? charge.payment_intent : charge.payment_intent?.id;
  if (piId) {
    try {
      const sessions = await stripe.checkout.sessions.list({ payment_intent: piId, limit: 1 });
      const s = sessions.data[0];
      if (s && isProgramMetadata(s.metadata)) {
        await handleProgramRefund({ sessionId: s.id });
        return;
      }
      if (s?.metadata?.kind === 'gift') {
        const revoked = await db
          .update(accessGrants)
          .set({ revokedAt: new Date() })
          .where(eq(accessGrants.stripeSessionId, s.id))
          .returning({ email: accessGrants.email });
        console.log(`[webhook] gift refunded, grant revoked for ${revoked[0]?.email ?? 'unknown'} (${s.id})`);
        return;
      }
    } catch (err) {
      console.error('[webhook] gift refund lookup failed:', err);
    }
  }
  console.log(`[webhook] refund on non-subscription charge ${charge.id}, nothing to revoke`);
}

/**
 * Stripe fires customer.subscription.trial_will_end 3 days before a trial
 * converts. Send the heads-up email: honest billing (no surprise charges,
 * same ethos as the 14-day renewal reminder) and our best conversion nudge.
 */
async function handleTrialWillEnd(sub: Stripe.Subscription) {
  if (!sub.trial_end) return;
  const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer.id;

  const userRows = await db
    .select()
    .from(users)
    .where(eq(users.stripeCustomerId, customerId))
    .limit(1);
  const user = userRows[0];
  if (!user) {
    console.warn('[webhook] trial_will_end for unknown customer:', customerId);
    return;
  }

  // Skip if the user already canceled. Stripe still fires this event for
  // trials with cancel_at_period_end set, but "your card will be charged"
  // would be flat-out wrong for them.
  if (sub.cancel_at_period_end) {
    console.log(`[webhook] trial_will_end for ${user.email}, already canceled, skipping email`);
    return;
  }

  let firstName: string | undefined;
  try {
    const clerk = getClerk();
    if (clerk && user.clerkId) {
      const u = await clerk.users.getUser(user.clerkId);
      firstName = u.firstName || undefined;
    }
  } catch {
    /* name is a nice-to-have */
  }

  const { STRIPE_PRICES, planForPriceId } = await import('@/lib/stripe-prices');
  const trialPriceId = sub.items.data[0]?.price.id;
  const isFounder = trialPriceId === STRIPE_PRICES.MEMBERSHIP_FOUNDER;
  const base = process.env.NEXT_PUBLIC_URL || 'https://anywherelearning.co';

  try {
    await sendTrialEndingEmail({
      to: user.email,
      firstName,
      isFounderPhase: isFounder,
      trialEndDate: new Date(sub.trial_end * 1000).toISOString(),
      manageUrl: `${base}/account/settings`,
      homeUrl: `${base}/account/home`,
      plan: planForPriceId(trialPriceId),
      // Offer subs (fall, map owner) carry `offer` from checkout: show the discounted first year.
      priceOverride: offerFirstYearPrice(sub.metadata?.offer, isFounder),
    });
    console.log(`[webhook] sent trial-ending email to ${user.email}`);
  } catch (err) {
    console.error('[webhook] trial-ending email failed:', err);
  }
}

/**
 * Co-op codes are sized for the yearly plan: $20 off, repeating for 12 months
 * (lib/coop-offer.ts). The monthly price shares the yearly product at Stripe,
 * so the coupon's product limit can't keep it off monthly, and Checkout lets a
 * family type any code. On the $15 monthly plan that coupon would make every
 * month free for a year. So when a new monthly subscription carries it, drop
 * the discount before the first charge (the free trial runs first).
 * Percent and "once" codes (partners, HEWA, free-year) are left alone: on
 * monthly they only discount the first month(s) as intended.
 */
async function dropYearlyOnlyDiscountOnMonthly(sub: Stripe.Subscription) {
  const { STRIPE_PRICES } = await import('@/lib/stripe-prices');
  if (sub.items.data[0]?.price?.id !== STRIPE_PRICES.MEMBERSHIP_MONTHLY) return;
  if (!sub.discounts || sub.discounts.length === 0) return;
  const full = await stripe.subscriptions.retrieve(sub.id, { expand: ['discounts'] });
  const discounts = (full.discounts || []).filter(
    (d): d is Stripe.Discount => typeof d !== 'string',
  );
  const yearlyOnly: string[] = [COOP_OFFER.couponId, PROGRAM_OFFER.couponId];
  if (!discounts.some((d) => d.coupon?.id && yearlyOnly.includes(d.coupon.id))) return;
  // '' clears them; [] is ignored by Stripe.
  await stripe.subscriptions.update(sub.id, { discounts: '' });
  console.warn(`[webhook] removed co-op/program discount from monthly subscription ${sub.id} (those codes are yearly only)`);
}

/** Upsert a subscriptions row from a Stripe Subscription object. */
async function upsertSubscriptionFromStripe(sub: Stripe.Subscription) {
  // The A Reason to Learn 2-payment plan is a subscription too, but not a
  // membership: never let it into the subscriptions table.
  if (isProgramMetadata(sub.metadata)) return;
  const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer.id;
  const priceId = sub.items.data[0]?.price.id || '';

  // current_period_end moved from the subscription to its items in newer
  // Stripe API versions. Try both locations, then trial_end (during a trial
  // the period ends when the trial does), then the +1yr fallback. Without
  // the item-level read, every row written under the new API silently got
  // the fallback — which told trial members their membership "starts" a
  // year out and over-extended access windows for cancellations.
  const topLevelEnd = (sub as Stripe.Subscription & { current_period_end?: number })
    .current_period_end;
  const itemLevelEnd = (
    sub.items.data[0] as (typeof sub.items.data)[0] & { current_period_end?: number }
  )?.current_period_end;
  const periodEndUnix = topLevelEnd ?? itemLevelEnd ?? sub.trial_end ?? null;
  let periodEnd = periodEndUnix
    ? new Date(periodEndUnix * 1000)
    : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);

  // Canceled before the trial finished = never paid a cent. Access drops NOW,
  // not at the trial's natural end, and definitely not at the +365d fallback
  // above, which would hand out a free year to anyone whose cancel event
  // arrived without a top-level current_period_end. The access tier resolver
  // grants 'canceled' subs access while periodEnd > now, so forcing periodEnd
  // to now is what actually revokes it.
  const wasTrialCancel =
    sub.status === 'canceled' && !!sub.trial_end && sub.trial_end * 1000 > Date.now();
  if (wasTrialCancel) periodEnd = new Date();

  // Find user by stripeCustomerId
  const userRows = await db
    .select()
    .from(users)
    .where(eq(users.stripeCustomerId, customerId))
    .limit(1);
  const user = userRows[0];
  if (!user) {
    console.warn('[webhook] subscription for unknown customer:', customerId);
    return;
  }

  const existing = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.stripeSubscriptionId, sub.id))
    .limit(1);

  const previousStatus = existing[0]?.status;

  if (existing[0]) {
    await db
      .update(subscriptions)
      .set({
        status: sub.status,
        // Plan switches in the billing portal (monthly <-> yearly) change the
        // price on the same subscription; the download cap and emails read it.
        ...(priceId && { stripePriceId: priceId }),
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: sub.cancel_at_period_end ?? false,
        updatedAt: new Date(),
      })
      .where(eq(subscriptions.id, existing[0].id));
  } else {
    await db.insert(subscriptions).values({
      userId: user.id,
      stripeCustomerId: customerId,
      stripeSubscriptionId: sub.id,
      stripePriceId: priceId,
      status: sub.status,
      currentPeriodEnd: periodEnd,
      cancelAtPeriodEnd: sub.cancel_at_period_end ?? false,
    });
  }
  console.log(`[webhook] subscription ${sub.id} → ${sub.status} for ${user.email}`);

  // A trial member scheduled their trial to expire: they'll never pay, so
  // they get the "nothing will be charged" confirmation now. Keyed on the
  // current state rather than the false → true transition, because the first
  // event we see can already carry cancel_at_period_end = true (no prior row
  // to compare against). sendTrialCanceledOnce dedupes per subscription.
  if (sub.status === 'trialing' && (sub.cancel_at_period_end ?? false) === true) {
    await sendTrialCanceledOnce(user, sub.id, priceId);
  }

  // Cancellation scheduled: cancel_at_period_end flipped false → true (the
  // billing portal's "Cancel plan"). Confirm by email right away — the
  // subscription stays active until period end, so the deletion event (and
  // its emails/tags) won't arrive for days or months. The false → true
  // transition check makes this fire exactly once per cancellation.
  const capTurnedOn =
    !!existing[0] &&
    existing[0].cancelAtPeriodEnd === false &&
    (sub.cancel_at_period_end ?? false) === true;
  if (capTurnedOn && sub.status === 'active') {
    const { planForPriceId } = await import('@/lib/stripe-prices');
    const plan = planForPriceId(priceId);
    await notifyOwnerOnce(`member_cancel:${sub.id}:${periodEnd.toISOString().slice(0, 10)}`, `Membership canceled: ${user.email}`, [
      'A paying member canceled. Their access stays on until the end of what they paid for.',
      '',
      `Email: ${user.email}`,
      `Plan: ${planLabel(plan, sub.metadata?.offer)}`,
      `Access ends: ${shortDate(periodEnd)}`,
      reasonLine(await recentExitReason(user.email)),
    ]);
    const firstName = await firstNameForClerkId(user.clerkId);
    const base = process.env.NEXT_PUBLIC_URL || 'https://anywherelearning.co';
    try {
      const surveyToken = await createExitSurvey(user.email, 'member-cancel', plan);
      await sendMembershipCancellationScheduledEmail({
        to: user.email,
        firstName,
        accessUntil: periodEnd.toISOString(),
        plan,
        manageUrl: `${base}/account/settings`,
        surveyToken,
      });
      console.log(`[webhook] sent cancellation-scheduled email to ${user.email}`);
      // Win-back segment starts now, not months later at period end.
      try {
        await subscribeAndTag(user.email, ['member-canceled']);
      } catch (err) {
        console.warn('[webhook] kit member-canceled tagging failed:', err);
      }
    } catch (err) {
      console.error('[webhook] cancellation email failed:', err);
    }
  }

  // Trial → paid conversion: the first real invoice was paid and Stripe
  // flipped status from 'trialing' to 'active'. Swap the Kit segment so this
  // person starts getting member broadcasts instead of trial nudges.
  if (previousStatus === 'trialing' && sub.status === 'active') {
    const { STRIPE_PRICES, planForPriceId } = await import('@/lib/stripe-prices');
    const isFounder = priceId === STRIPE_PRICES.MEMBERSHIP_FOUNDER;
    const plan = planForPriceId(priceId);
    try {
      await applyAndRemoveTags(user.email, {
        add: ['member', ...(isFounder ? ['founder'] : [])],
        remove: ['trial-member'],
      });
      console.log(`[webhook] trial converted to paid for ${user.email}`);
    } catch (err) {
      console.warn('[webhook] kit trial-conversion tagging failed:', err);
    }
    await notifyOwnerOnce(`converted:${sub.id}`, `Trial converted to paid: ${user.email}`, [
      'A free trial just turned into a paying membership.',
      '',
      `Email: ${user.email}`,
      `Plan: ${planLabel(plan, sub.metadata?.offer)}`,
    ]);

    // Meta Conversions API: the moment real money changes hands. Happens
    // off-site 7 days after signup, so only the server can report it. This
    // is the event a trial campaign should ultimately optimize toward.
    {
      const unitAmount = sub.items.data[0]?.price.unit_amount;
      const value = typeof unitAmount === 'number' ? unitAmount / 100 : 0;
      await sendMetaEvent({
        eventName: 'Subscribe',
        eventId: `${sub.id}_converted`,
        userData: {
          email: user.email,
          externalId: customerId,
          ...metaMatchFromMetadata(sub.metadata),
        },
        customData: {
          value,
          currency: (sub.currency || 'usd').toUpperCase(),
          content_name: `membership-${plan}`,
          predicted_ltv: value,
        },
      });
    }

    // Resend confirmation — acknowledge the moment they became a paying member.
    // The day-0 welcome already went out, so this is the only nod to conversion.
    try {
      let firstName: string | undefined;
      try {
        const clerk = getClerk();
        if (clerk && user.clerkId) {
          const u = await clerk.users.getUser(user.clerkId);
          firstName = u.firstName || undefined;
        }
      } catch {
        /* name is a nice-to-have */
      }
      const base = process.env.NEXT_PUBLIC_URL || 'https://anywherelearning.co';
      await sendMembershipConvertedEmail({
        to: user.email,
        firstName,
        isFounderPhase: isFounder,
        renewalDate: periodEnd.toISOString(),
        homeUrl: `${base}/account/home`,
        manageUrl: `${base}/account/settings`,
        plan,
        firstYearPrice: offerFirstYearPrice(sub.metadata?.offer, isFounder),
      });
      console.log(`[webhook] sent membership-converted email to ${user.email}`);
    } catch (err) {
      console.error('[webhook] membership-converted email failed:', err);
    }
  }

  // Keep Clerk publicMetadata in sync with the DB so the SiteHeader badge
  // updates immediately when a subscription ends. Without this, a canceled
  // user keeps showing "Member" in the nav until they sign out + back in.
  // A trial cancelled because the family bought A Reason to Learn: the
  // program's 12-month grant already set the member tag and badge. Don't
  // undo them, and don't send the trial-cancel email or win-back tags.
  if (sub.status === 'canceled' && sub.metadata?.replaced_by === PROGRAM_REPLACED_TRIAL) {
    try {
      await applyAndRemoveTags(user.email, { add: [], remove: ['trial-member'] });
    } catch (err) {
      console.warn('[webhook] kit tag cleanup after program trial cancel failed:', err);
    }
    console.log(`[webhook] trial ${sub.id} replaced by the program for ${user.email}`);
    return;
  }

  if (sub.status === 'canceled' || sub.status === 'incomplete_expired') {
    try {
      const clerk = getClerk();
      if (clerk && user.clerkId) {
        await clerk.users.updateUserMetadata(user.clerkId, {
          publicMetadata: { tier: 'guest', founder: false },
        });
        console.log(`[webhook] Clerk metadata → guest for ${user.email}`);
      }
    } catch (err) {
      console.warn('[webhook] could not write canceled metadata:', err);
    }

    // Kit lifecycle: trial cancels get their own segment ('trial-canceled',
    // the win-back list; they never paid, so 'lapsed-member' would be wrong).
    // Otherwise: period ALREADY ended (natural expiry) → lapsed-member;
    // period still in the future (user clicked Cancel but hasn't reached
    // their renewal date) → member-canceled. The refund path handles its
    // own Kit tagging above; this only runs for non-refund cancellations.
    try {
      // Two ways a trial dies without converting: canceled mid-trial
      // (trial_end still in the future) or cancel_at_period_end reaching the
      // trial's natural end (deletion arrives AFTER trial_end, but our DB row
      // still says 'trialing'). Both mean they never paid.
      if (wasTrialCancel || previousStatus === 'trialing') {
        await applyAndRemoveTags(user.email, {
          add: ['trial-canceled'],
          remove: ['trial-member', 'member', 'founder'],
        });
        // Confirmation email. A no-op if it already went out when they
        // scheduled the cancel earlier in the trial.
        await sendTrialCanceledOnce(user, sub.id, priceId || existing[0]?.stripePriceId);
      } else {
        const expired = periodEnd <= new Date();
        if (expired) {
          await applyAndRemoveTags(user.email, {
            add: ['lapsed-member'],
            remove: ['member', 'founder', 'member-canceled', 'trial-member'],
          });
        } else {
          await subscribeAndTag(user.email, ['member-canceled']);
        }
      }
    } catch (err) {
      console.warn('[webhook] kit cancel tagging failed:', err);
    }
  }
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get('stripe-signature');
  if (!signature) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  }
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    console.error('STRIPE_WEBHOOK_SECRET is not set');
    return NextResponse.json({ error: 'Server config error' }, { status: 500 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, secret);
  } catch (err) {
    console.error('[webhook] signature verification failed:', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  // Idempotency: Stripe delivers events at-least-once. Claim this event id
  // before doing any work; if the insert conflicts, we've already processed it
  // (or are processing it concurrently) so we ack and skip. This makes the
  // non-idempotent side effects (welcome email, Kit tags) replay-safe by
  // construction instead of by luck. If the DB is unreachable we fall through
  // and process anyway, so a transient DB blip never drops a real event.
  try {
    const claimed = await db
      .insert(stripeEvents)
      .values({ id: event.id, type: event.type })
      .onConflictDoNothing()
      .returning({ id: stripeEvents.id });
    if (claimed.length === 0) {
      console.log('[webhook] duplicate event, skipping:', event.id, event.type);
      return NextResponse.json({ received: true, duplicate: true });
    }
  } catch (err) {
    console.warn('[webhook] idempotency check failed, processing anyway:', err);
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;
      case 'checkout.session.expired':
        await handleCheckoutExpired(event.data.object as Stripe.Checkout.Session);
        break;
      case 'customer.subscription.created':
        try {
          await dropYearlyOnlyDiscountOnMonthly(event.data.object as Stripe.Subscription);
        } catch (err) {
          console.error('[webhook] co-op monthly guard failed:', err);
        }
        await upsertSubscriptionFromStripe(event.data.object as Stripe.Subscription);
        break;
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
        await upsertSubscriptionFromStripe(event.data.object as Stripe.Subscription);
        break;
      case 'customer.subscription.trial_will_end':
        await handleTrialWillEnd(event.data.object as Stripe.Subscription);
        break;
      case 'invoice.paid': {
        const inv = event.data.object as Stripe.Invoice & { subscription?: string };
        if (inv.subscription) {
          const sub = await stripe.subscriptions.retrieve(
            typeof inv.subscription === 'string' ? inv.subscription : inv.subscription,
          );
          await upsertSubscriptionFromStripe(sub);
        }
        break;
      }
      case 'invoice.payment_failed':
        await handlePaymentFailed(event.data.object as Stripe.Invoice);
        break;
      case 'charge.refunded':
        await handleChargeRefunded(event.data.object as Stripe.Charge);
        break;
      default:
        // Silently acknowledge unhandled events so Stripe stops retrying.
        break;
    }
    return NextResponse.json({ received: true });
  } catch (err) {
    // Release the idempotency claim so Stripe's retry actually REPROCESSES
    // this event (otherwise the retry would be skipped as a duplicate and the
    // failure would be permanent). Best-effort: if the delete fails, the event
    // is at worst not retried, same as before this guard existed.
    try {
      await db.delete(stripeEvents).where(eq(stripeEvents.id, event.id));
    } catch (delErr) {
      console.warn('[webhook] failed to release idempotency claim:', delErr);
    }
    // Return 500 so Stripe RETRIES (it backs off over ~3 days). A handler
    // throw here is almost always transient (DB/Clerk/Stripe-API blip) during
    // provisioning. Swallowing it as 200 would mean a PAID customer who never
    // gets a user row, access, or welcome email, with no automatic recovery.
    // A persistent handler bug will surface loudly as failed deliveries in the
    // Stripe dashboard, which is the right place to notice it.
    console.error('[webhook] handler failed, returning 500 for Stripe retry:', err);
    return NextResponse.json({ error: 'handler error' }, { status: 500 });
  }
}
