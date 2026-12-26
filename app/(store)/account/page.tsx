import type { Metadata } from 'next';
import { memberExcerpt } from '@/lib/member-copy';
import { getFallbackProducts } from '@/lib/fallback-products';
import { effortFor } from '@/lib/activity-effort';
import { guideSearchWords } from '@/lib/guide-search-words';
import { CATEGORY_LABELS } from '@/lib/categories';
import { downloadCapForPlan, IS_FOUNDER_PHASE, MEMBERSHIP_PRICE_YEAR, MONTHLY_PLAN_PRICE_MONTH } from '@/lib/membership';
import { planForPriceId } from '@/lib/stripe-prices';
import { trialPriceLabel } from '@/lib/offer-price';
import { getDownloadAllowanceForClerkId } from '@/lib/activity-events';
import AccountDashboard, { type DashboardActivity } from './AccountDashboard';

export const metadata: Metadata = {
  title: 'Your Library',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

// Per-category accent colors (mirrors shop page TRACKS map).
const TRACK_COLORS: Record<string, { color: string; deep: string }> = {
  'real-world-math': { color: '#588157', deep: '#3A5A40' },
  entrepreneurship: { color: '#C97B5C', deep: '#7A3D24' },
  'ai-literacy': { color: '#B6913F', deep: '#7A5E1F' },
  'communication-writing': { color: '#3A5A40', deep: '#26331F' },
  'planning-problem-solving': { color: '#588157', deep: '#3A5A40' },
  'creativity-maker': { color: '#C97B5C', deep: '#7A3D24' },
  'outdoor-learning': { color: '#3A5A40', deep: '#26331F' },
  worldschooling: { color: '#8A8470', deep: '#5A5240' },
  'emotional-social-skills': { color: '#B6748A', deep: '#7A4858' },
};

// ─── TIER DETECTION ──────────────────────────────────────────
// Until Stripe + Clerk are fully wired, we read tier from a cookie / query
// param so both views are testable. Visit /account?tier=trial to preview the
// free-trial view, or ?tier=member for the full library.
interface TierState {
  tier: 'member' | 'trial' | 'guest';
  /** Trial-only: when the trial converts to a paid membership. */
  trialEndsAt: Date | null;
  /** Stripe Price ID of the granting subscription (null in previews). */
  stripePriceId: string | null;
  /** Trial-only: used to look up an offer price. */
  stripeSubscriptionId?: string | null;
}

async function detectTier(searchParams: { tier?: string }): Promise<TierState> {
  // Dev/preview override (NEVER in production — otherwise anyone could append
  // ?tier=member and load the library shell without a subscription). The
  // content endpoints (/api/view, /api/download) always gate on real access,
  // so this only ever affected the dashboard UI, but it has no business
  // running in prod regardless.
  if (process.env.NODE_ENV !== 'production') {
    if (searchParams.tier === 'member') return { tier: 'member', trialEndsAt: null, stripePriceId: null };
    if (searchParams.tier === 'guest') return { tier: 'guest', trialEndsAt: null, stripePriceId: null };
    if (searchParams.tier === 'trial') {
      return {
        tier: 'trial',
        trialEndsAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        stripePriceId: null,
      };
    }
  }

  // Real lookup: Clerk → DB
  try {
    const { auth } = await import('@clerk/nextjs/server');
    const { getAccessContextForClerkId } = await import('@/lib/access');
    const { userId } = await auth();
    if (userId) {
      const access = await getAccessContextForClerkId(userId);
      return {
        tier: access.tier,
        trialEndsAt: access.trialEndsAt,
        stripePriceId: access.stripePriceId,
        stripeSubscriptionId: access.stripeSubscriptionId,
      };
    }
  } catch {
    /* Clerk or DB not configured */
  }

  return { tier: 'guest', trialEndsAt: null, stripePriceId: null };
}

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string; name?: string; reason?: string }>;
}) {
  const sp = await searchParams;
  const { tier, trialEndsAt, stripePriceId, stripeSubscriptionId } = await detectTier(sp);

  // Guests (signed in, no active membership) are no longer bounced here: the
  // account layout renders the soft-paywall teaser over every member page,
  // including this one, so the library shows through the blur as a preview.
  // We still resolve tier above so trial vs member rendering stays correct.

  // Pull the signed-in user's first name from Clerk. Fall back to the ?name
  // query param (used by the sandbox tier preview) or 'Member' if neither.
  let userName = sp.name?.trim() || '';
  if (!userName) {
    try {
      const { currentUser } = await import('@clerk/nextjs/server');
      const u = await currentUser();
      userName =
        u?.firstName?.trim() ||
        u?.fullName?.trim().split(/\s+/)[0] ||
        u?.username?.trim() ||
        '';
    } catch {
      /* Clerk not configured */
    }
  }
  if (!userName) userName = 'Member';

  const allProducts = getFallbackProducts().filter(
    (p) => p.category !== 'bundle' && p.category !== 'start-here',
  );

  // Members and trial members see the whole library. The trial is gated at
  // download time (view-only), not at browsing time.
  const tierActivities = allProducts;

  // Skills Map guides live in the hero button now, not the grid.
  const activities: DashboardActivity[] = await Promise.all(
    tierActivities.map(async (p) => {
      const theme = TRACK_COLORS[p.category] || TRACK_COLORS['real-world-math'];
      return {
        slug: p.slug,
        title: p.name,
        excerpt: memberExcerpt(p.shortDescription),
        category: p.category,
        categoryLabel: CATEGORY_LABELS[p.category] || p.category,
        trackColor: theme.color,
        trackDeep: theme.deep,
        ageRange: p.ageRange || 'Ages 6–14',
        imageUrl: p.imageUrl ?? null,
        effort: effortFor(p.slug),
        words: await guideSearchWords(p.slug),
      };
    }),
  );

  // A member who hit the download cap gets bounced here by the download
  // endpoint; look up when their oldest download ages out so the banner can
  // say when the next slot frees up.
  let downloadCap: { used: number; cap: number; resetsAt: string | null; isMonthly: boolean } | null = null;
  if (tier === 'member' && sp.reason === 'download-cap') {
    const isMonthly = planForPriceId(stripePriceId) === 'monthly';
    const cap = downloadCapForPlan(isMonthly ? 'monthly' : 'annual');
    try {
      const { auth } = await import('@clerk/nextjs/server');
      const { userId } = await auth();
      const allowance = userId ? await getDownloadAllowanceForClerkId(userId, '', cap) : null;
      if (allowance) {
        downloadCap = {
          used: allowance.used,
          cap: allowance.cap,
          resetsAt: allowance.resetsAt?.toISOString() ?? null,
          isMonthly,
        };
      }
    } catch {
      /* banner falls back to generic copy */
    }
    if (!downloadCap) downloadCap = { used: cap, cap, resetsAt: null, isMonthly };
  }

  return (
    <AccountDashboard
      userName={userName}
      tier={tier}
      activities={activities}
      downloadCap={downloadCap}
      trial={
        tier === 'trial'
          ? {
              endsAt: (trialEndsAt ?? new Date()).toISOString(),
              // Monthly trials never hold a founder spot, and their upgrade
              // price is $15/month, not the annual rate.
              isFounder: planForPriceId(stripePriceId) === 'monthly' ? false : IS_FOUNDER_PHASE,
              priceLabel:
                planForPriceId(stripePriceId) === 'monthly'
                  ? MONTHLY_PLAN_PRICE_MONTH
                  : await trialPriceLabel(stripeSubscriptionId ?? null, MEMBERSHIP_PRICE_YEAR),
            }
          : null
      }
      // A direct download URL bounces a trial member here with this reason;
      // open the upgrade-to-download modal instead of leaving them wondering.
      initialCapModal={tier === 'trial' && sp.reason === 'trial-upgrade-to-download'}
    />
  );
}
