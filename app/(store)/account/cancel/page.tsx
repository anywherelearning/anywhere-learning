import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { currentUser } from '@clerk/nextjs/server';
import { and, desc, eq, inArray } from 'drizzle-orm';
import { db } from '@/lib/db';
import { users, subscriptions } from '@/lib/db/schema';
import { STRIPE_PRICES, planForPriceId } from '@/lib/stripe-prices';
import { stripe } from '@/lib/stripe';
import { FOUNDER_PRICE_USD, POST_FOUNDER_PRICE_USD, MONTHLY_PRICE_USD } from '@/lib/membership';
import MemberHero from '@/components/account/MemberHero';
import CancelFlow, { type CancelSubject } from './CancelFlow';

export const metadata: Metadata = {
  title: 'Cancel Membership',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

function longDate(d: Date): string {
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

/**
 * /account/cancel — the in-site cancel flow. One tap for the reason, then
 * either the confirm step or, for yearly members who say it's too expensive,
 * the option to move to monthly when their year ends. Replaces sending paid
 * members straight to the Stripe portal to cancel.
 *
 * `?preview=trial|annual|monthly` (non-production only) renders the flow with
 * sample data so it can be checked without a live subscription.
 */
export default async function CancelPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const { preview } = await searchParams;
  let subject: CancelSubject | null = null;

  if (preview && process.env.VERCEL_ENV !== 'production') {
    const end = longDate(new Date(Date.now() + 1000 * 60 * 60 * 24 * (preview === 'trial' ? 4 : 120)));
    subject = {
      isTrial: preview === 'trial',
      plan: preview === 'monthly' ? 'monthly' : 'annual',
      endsOn: end,
      yearlyPrice: FOUNDER_PRICE_USD,
      monthlyPrice: MONTHLY_PRICE_USD,
      alreadyEnding: false,
      switchingToMonthly: false,
    };
  } else {
    let clerkId: string | null = null;
    try {
      clerkId = (await currentUser())?.id ?? null;
    } catch {
      /* Clerk not configured */
    }
    if (!clerkId) redirect('/sign-in');

    const rows = await db
      .select({
        subId: subscriptions.stripeSubscriptionId,
        priceId: subscriptions.stripePriceId,
        status: subscriptions.status,
        cancelAtPeriodEnd: subscriptions.cancelAtPeriodEnd,
        periodEnd: subscriptions.currentPeriodEnd,
      })
      .from(subscriptions)
      .innerJoin(users, eq(subscriptions.userId, users.id))
      .where(and(eq(users.clerkId, clerkId), inArray(subscriptions.status, ['active', 'trialing', 'past_due'])))
      .orderBy(desc(subscriptions.createdAt))
      .limit(1);
    const row = rows[0];
    // Nothing billable to cancel (gift/grant members, guests): settings
    // explains what they have.
    if (!row) redirect('/account/settings#membership');

    let switchingToMonthly = false;
    try {
      const live = await stripe.subscriptions.retrieve(row.subId);
      switchingToMonthly = !!live.schedule;
    } catch {
      /* show the flow anyway; the API re-checks */
    }

    subject = {
      isTrial: row.status === 'trialing',
      plan: planForPriceId(row.priceId),
      endsOn: longDate(row.periodEnd),
      yearlyPrice: row.priceId === STRIPE_PRICES.MEMBERSHIP_STANDARD ? POST_FOUNDER_PRICE_USD : FOUNDER_PRICE_USD,
      monthlyPrice: MONTHLY_PRICE_USD,
      alreadyEnding: row.cancelAtPeriodEnd,
      switchingToMonthly,
    };
  }

  return (
    <main
      className="pb-16"
      style={{ background: 'linear-gradient(180deg,var(--am-bg1),var(--am-bg2))', minHeight: '100vh', color: 'var(--am-ink)' }}
    >
      <MemberHero kicker="Settings & billing" title={subject.isTrial ? 'Cancel your trial' : 'Cancel your membership'} />
      <div className="mx-auto max-w-[640px] px-4 sm:px-6 pt-6">
        <CancelFlow subject={subject} />
      </div>
    </main>
  );
}
