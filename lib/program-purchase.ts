/**
 * Stripe webhook side of A Reason to Learn (checkout: /api/checkout/reason-to-learn).
 *
 * Every program checkout carries metadata.kind = 'rtl' (on the session, and on
 * the 2-payment subscription), so the membership code paths skip it.
 *
 * On payment (handleProgramPurchase):
 *   1. Record the seat in program_enrollments (unique per session, so a
 *      replayed webhook can't take two seats).
 *   2. Two payments: end the subscription after the second charge (cancel_at).
 *   3. New families: a 12-month access grant (no separate grant email), and
 *      any running free trial is cancelled so the card isn't charged $99 on top.
 *   4. Kit tags, the "You're in" email, and a note to Amelie.
 *
 * On refund (handleProgramRefund): free the seat, revoke the grant, stop any
 * remaining payment.
 */

import type Stripe from 'stripe';
import { and, eq, isNull } from 'drizzle-orm';
import { stripe } from '@/lib/stripe';
import { db } from '@/lib/db';
import { accessGrants, programEnrollments, subscriptions, users } from '@/lib/db/schema';
import { grantAccess } from '@/lib/access-grants';
import { applyAndRemoveTags, subscribeAndTag } from '@/lib/convertkit';
import { generateSignInUrl, findOrCreateClerkUser } from '@/lib/member-provision';
import { sendOwnerAlertEmail, sendProgramWelcomeEmail } from '@/lib/resend';
import {
  REASON_TO_LEARN,
  RTL_CALLS_LABEL,
  RTL_CALL_DATES,
  RTL_WRAPUP_LABEL,
  RTL_MEMBERSHIP_MONTHS,
  RTL_PRICE,
  RTL_REFUND_LABEL,
  RTL_WEEKS,
  rtlSeatsTaken,
} from '@/lib/reason-to-learn';


/** Stripe subscription metadata.replaced_by on a trial the program cancelled. */
export const PROGRAM_REPLACED_TRIAL = 'rtl-program';

export function isProgramMetadata(md: Stripe.Metadata | null | undefined): boolean {
  return md?.kind === 'rtl';
}

export async function handleProgramPurchase(session: Stripe.Checkout.Session): Promise<void> {
  if (session.payment_status !== 'paid') {
    console.log('[rtl] session not paid, ignoring:', session.id);
    return;
  }
  const md = session.metadata || {};
  const cohort = md.cohort || 'unknown';
  const tier = md.tier === 'member' ? 'member' : 'new';
  const plan = 'full';
  const email = (session.customer_details?.email || session.customer_email || '').toLowerCase();
  const fullName = session.customer_details?.name?.trim() || '';
  const firstName = fullName.split(/\s+/)[0] || undefined;
  const lastName = fullName.split(/\s+/).slice(1).join(' ') || undefined;
  const subId = typeof session.subscription === 'string' ? session.subscription : session.subscription?.id ?? null;

  if (!email) {
    await sendOwnerAlertEmail({
      subject: 'A Reason to Learn: paid but no email',
      text: `Stripe session ${session.id} was paid but has no email. Find the family in Stripe and add them by hand.`,
    }).catch(() => {});
    return;
  }

  // 1. The seat. onConflictDoNothing = this session was already handled.
  const inserted = await db
    .insert(programEnrollments)
    .values({
      cohort,
      email,
      firstName: firstName ?? null,
      tier,
      plan,
      amountCents: session.amount_total ?? 0,
      stripeSessionId: session.id,
      stripeSubscriptionId: subId,
    })
    .onConflictDoNothing({ target: programEnrollments.stripeSessionId })
    .returning({ id: programEnrollments.id });
  if (inserted.length === 0) {
    console.log('[rtl] session already recorded:', session.id);
    return;
  }
  const enrollmentId = inserted[0].id;
  const notes: string[] = [];


  // 3. New families: a year of membership.
  let signInUrl: string | undefined;
  if (tier === 'new') {
    const result = await grantAccess({
      email,
      months: RTL_MEMBERSHIP_MONTHS,
      source: 'program',
      firstName,
      lastName,
      note: `A Reason to Learn ${cohort}`,
      stripeSessionId: session.id,
      sendEmail: false,
      allowWhilePaying: true,
    });
    if (result.ok) {
      await db.update(programEnrollments).set({ grantId: result.grantId }).where(eq(programEnrollments.id, enrollmentId));
      if (result.warning) notes.push(`${result.warning} They paid the new-family price: refund them $${RTL_PRICE.newFull - RTL_PRICE.member} so they pay the member price.`);
    } else {
      notes.push(`The year of membership was NOT granted: ${result.error} Grant it by hand at /admin/grants (12 months, source "A Reason to Learn").`);
    }

    // A free trial would turn into a $99 charge on top of the program.
    try {
      const u = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
      if (u[0]) {
        const trials = await db
          .select({ stripeSubscriptionId: subscriptions.stripeSubscriptionId })
          .from(subscriptions)
          .where(and(eq(subscriptions.userId, u[0].id), eq(subscriptions.status, 'trialing')));
        for (const t of trials) {
          if (!t.stripeSubscriptionId) continue;
          // Label it first: the deletion webhook reads this and skips the
          // trial-cancel email, the win-back Kit tags and the guest badge,
          // since the program's year of membership replaces the trial.
          await stripe.subscriptions.update(t.stripeSubscriptionId, {
            metadata: { replaced_by: PROGRAM_REPLACED_TRIAL },
          });
          await stripe.subscriptions.cancel(t.stripeSubscriptionId);
          notes.push(`Cancelled their free trial (${t.stripeSubscriptionId}) so they aren't charged for a membership on top.`);
        }
      }
    } catch (err) {
      console.error('[rtl] trial cancel failed:', err);
      notes.push('Could not check for a running free trial. Look them up in Stripe and cancel any trial.');
    }

    try {
      const clerkUser = await findOrCreateClerkUser(email, firstName, lastName);
      if (clerkUser) signInUrl = await generateSignInUrl(clerkUser.id, '/account/welcome');
    } catch (err) {
      console.warn('[rtl] sign-in link failed:', err);
    }
  }

  // 4. Kit, the confirmation email, and a note to Amelie.
  try {
    await subscribeAndTag(email, [`rtl-${cohort}`, 'rtl-enrolled'], firstName ? { first_name: firstName } : undefined);
    await applyAndRemoveTags(email, { add: [], remove: [REASON_TO_LEARN.interestTag, 'checkout-abandoned'] });
  } catch (err) {
    console.warn('[rtl] kit tagging failed:', err);
  }

  try {
    await sendProgramWelcomeEmail({
      to: email,
      firstName,
      tier,
      signInUrl,
      runsLabel: REASON_TO_LEARN.runsLabel,
      callsLabel: RTL_CALLS_LABEL,
      refundLabel: RTL_REFUND_LABEL,
      callDates: RTL_CALL_DATES,
      wrapUpLabel: RTL_WRAPUP_LABEL,
      weeks: RTL_WEEKS.map((w) => ({ week: w.week, dates: w.dates, title: w.title, slug: w.slug })),
    });
  } catch (err) {
    console.error('[rtl] confirmation email failed:', err);
    notes.push('The "You\'re in" email failed to send. Send them a quick note by hand.');
  }

  const taken = await rtlSeatsTaken(cohort);
  const amount = ((session.amount_total ?? 0) / 100).toFixed(2);
  await sendOwnerAlertEmail({
    subject: `A Reason to Learn: ${firstName || email} joined (${taken} of ${REASON_TO_LEARN.capFamilies})`,
    text: [
      `${fullName || email} (${email}) just joined A Reason to Learn.`,
      `Price: ${tier === 'member' ? 'member' : 'new family'}, paid in full ($${amount}).`,
      `Spots taken: ${taken} of ${REASON_TO_LEARN.capFamilies}.`,
      ...(taken >= REASON_TO_LEARN.capFamilies
        ? ['THE GROUP IS FULL. Cancel the sign-up emails still scheduled in Kit and send the "group is full" note to rtl-interested instead (notes/RTL-SIGNUP-EMAILS.md, under S5).']
        : []),
      ...notes,
    ].join('\n'),
  }).catch(() => {});
}

/**
 * A program payment was refunded: free the seat, end the membership grant and
 * stop any second payment. Pass the checkout session id (one payment) or the
 * subscription id (older 2-payment sign-ups, none expected).
 */
export async function handleProgramRefund(ref: { sessionId?: string; subscriptionId?: string }): Promise<void> {
  const where = ref.sessionId
    ? eq(programEnrollments.stripeSessionId, ref.sessionId)
    : ref.subscriptionId
      ? eq(programEnrollments.stripeSubscriptionId, ref.subscriptionId)
      : null;
  if (!where) return;

  const rows = await db
    .update(programEnrollments)
    .set({ refundedAt: new Date() })
    .where(and(where, isNull(programEnrollments.refundedAt)))
    .returning();
  const row = rows[0];
  if (!row) return;

  if (row.grantId) {
    await db.update(accessGrants).set({ revokedAt: new Date() }).where(eq(accessGrants.id, row.grantId));
  }
  if (row.stripeSubscriptionId) {
    try {
      await stripe.subscriptions.cancel(row.stripeSubscriptionId, { invoice_now: false, prorate: false });
    } catch (err) {
      // Already cancelled is fine.
      console.warn('[rtl] cancel after refund:', err);
    }
  }
  try {
    await applyAndRemoveTags(row.email, {
      add: ['rtl-refunded'],
      remove: ['rtl-enrolled', `rtl-${row.cohort}`, ...(row.grantId ? ['member', 'grant-program'] : [])],
    });
  } catch (err) {
    console.warn('[rtl] kit refund tags failed:', err);
  }
  await sendOwnerAlertEmail({
    subject: `A Reason to Learn: refund for ${row.email}`,
    text: `The refund for ${row.email} went through. Their spot is free again${row.grantId ? ' and their year of membership has ended' : ''}${row.stripeSubscriptionId ? ', and no second payment will be taken' : ''}. Remove them from the private group if you already added them.`,
  }).catch(() => {});
}
