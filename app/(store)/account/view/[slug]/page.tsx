import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getFallbackProducts } from '@/lib/fallback-products';
import { IS_FOUNDER_PHASE, MEMBERSHIP_PRICE_YEAR, MONTHLY_PLAN_PRICE_MONTH } from '@/lib/membership';
import { planForPriceId } from '@/lib/stripe-prices';
import { trialPriceLabel } from '@/lib/offer-price';
import TrialDayLimit from '@/components/account/TrialDayLimit';
import GuideReader from '@/components/account/GuideReader';
import { loadGuideContent } from '@/lib/guide-content';
import { getPlanActivities } from '@/lib/plan-activities';

export const metadata: Metadata = {
  title: 'Activity Guide',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

const SKILLS_MAP_TITLES: Record<string, string> = {
  'skills-map-color': 'The Future-Ready Skills Map (Color)',
  'skills-map-bw': 'The Future-Ready Skills Map (Black & White)',
  'skills-map-phone': 'The Future-Ready Skills Map (Phone)',
};

/**
 * In-app PDF viewer. Everyone reads guides here: the browser's native PDF
 * viewer has its own download button, i.e. a download, which would let trials
 * (view-only) download and members sidestep the download cap. Members get the
 * same reader with a working download button.
 */
export default async function ActivityViewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // Resolve identity first, OUTSIDE the try. redirect() works by throwing
  // NEXT_REDIRECT; if it were inside the try, the catch would swallow the
  // sign-in redirect and the user would wrongly fall through to /join.
  let userId: string | null = null;
  try {
    const { auth } = await import('@clerk/nextjs/server');
    userId = (await auth()).userId;
  } catch {
    /* Clerk not configured — treated as signed-out below */
  }
  if (!userId) redirect(`/sign-in?redirect_url=${encodeURIComponent(`/account/view/${slug}`)}`);

  // Resolve tier from the DB. A failure here means no access (guest), which
  // bounces to /join below — never an open viewer.
  let tier: 'member' | 'trial' | 'guest' = 'guest';
  let trialEndsAt: string | null = null;
  let isMonthlyPlan = false;
  let trialSubId: string | null = null;
  let trialLimit: { resetsAt: Date | null } | null = null;
  try {
    const { getAccessContextForClerkId } = await import('@/lib/access');
    const access = await getAccessContextForClerkId(userId);
    tier = access.tier;
    trialEndsAt = access.trialEndsAt?.toISOString() ?? null;
    isMonthlyPlan = planForPriceId(access.stripePriceId) === 'monthly';
    if (tier === 'trial') trialSubId = access.stripeSubscriptionId ?? null;
    if (tier === 'trial' && access.userId) {
      const { getTrialViewAllowance } = await import('@/lib/activity-events');
      const allowance = await getTrialViewAllowance(access.userId, slug);
      if (!allowance.allowed) trialLimit = allowance;
    }
  } catch {
    /* fall through to the guest redirect below */
  }

  if (tier === 'guest') redirect('/#membership');

  if (trialLimit) return <TrialDayLimit resetsAt={trialLimit.resetsAt} />;

  const product = getFallbackProducts().find((p) => p.slug === slug);
  const title = product?.name || SKILLS_MAP_TITLES[slug] || 'Activity Guide';

  const [guide, yearlyLabel] = await Promise.all([
    loadGuideContent(slug),
    isMonthlyPlan ? MEMBERSHIP_PRICE_YEAR : trialPriceLabel(trialSubId, MEMBERSHIP_PRICE_YEAR),
  ]);

  // Just enough for "We did it!" to name the next stop on the trail.
  const trailActivities = getPlanActivities().map(({ slug, title, imageUrl, category, ageMin, ageMax, effort }) => ({
    slug, title, imageUrl, category, ageMin, ageMax, effort,
  }));

  return (
    <GuideReader
      guide={guide}
      trailActivities={trailActivities}
      slug={slug}
      title={title}
      tier={tier}
      trialEndsAt={trialEndsAt}
      priceLabel={isMonthlyPlan ? MONTHLY_PLAN_PRICE_MONTH : yearlyLabel}
      isFounder={isMonthlyPlan ? false : IS_FOUNDER_PHASE}
      imageUrl={product?.imageUrl ?? null}
      ageRange={product?.ageRange ?? null}
    />
  );
}
