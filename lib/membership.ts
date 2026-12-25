/**
 * Single source of truth for membership pricing and copy.
 *
 * Founder phase (first 100 members):
 *   - $99/year, locked in for life
 *   - "Founding member" labels, "Founder rate" tags
 *   - Cohort framing ("the first 100 are shaping this")
 *
 * Post-founder phase (101+):
 *   - $129/year, standard renewal
 *   - Generic "Member" labels, no special rate framing
 *   - No cohort framing
 *
 * WHEN YOU HIT 100 ACTIVE MEMBERS:
 *   1. Set IS_FOUNDER_PHASE to false in this file
 *   2. Deploy
 *   3. All founder-rate copy across the site swaps automatically
 *
 * That's it. One line. No other code changes needed.
 */

// ─── PHASE FLAG ──────────────────────────────────────────────
// Static override. Static = used in SSR-rendered site copy (homepage,
// /join, etc.) so we avoid a DB query on every page render.
//
// The CHECKOUT endpoint additionally calls `isFounderPhaseOpen()` below
// at runtime, which counts active subscriptions and enforces the
// FOUNDER_CAP automatically. So new buyers stop being charged the
// founder rate the moment we hit 100, even if this flag is still `true`.
//
// You can also flip this to `false` early to close the founder phase
// manually before reaching 100 (e.g. for a launch deadline).
//
// The founder rate closes on its own at FOUNDER_CLOSES_AT (decided Nov 2
// 2026: Tue Jan 12 2027, 11:59 PM Eastern). Server pages read this when they
// render, so /api/cron/founder-close refreshes every cached page right after
// the deadline; checkout checks the time on every request (isFounderPhaseOpen).
export const FOUNDER_CLOSES_AT = new Date('2027-01-13T05:00:00Z');

export function founderDeadlinePassed(now: number = Date.now()): boolean {
  return now >= FOUNDER_CLOSES_AT.getTime();
}

export const IS_FOUNDER_PHASE = !founderDeadlinePassed();

// ─── PRICING ────────────────────────────────────────────────
export const FOUNDER_PRICE_USD = 99;
export const POST_FOUNDER_PRICE_USD = 129;
export const FOUNDER_CAP = 100;

// ─── MONTHLY PLAN ───────────────────────────────────────────
// One monthly price for everyone. The founder rate is an annual-only perk:
// "locked in for life" is the reason to commit to a year, so monthly has no
// founder/standard split and no cap involvement beyond the member count.
// At $15/mo a full year costs $180 — the annual plan stays the clear better
// deal (45% less at the founder rate, 17% less at standard).
export const MONTHLY_PRICE_USD = 15;

/** "$15" — bare monthly-plan price. */
export const MONTHLY_PLAN_PRICE = `$${MONTHLY_PRICE_USD}`;

/** "$15/month" — the most common monthly-plan rendering. */
export const MONTHLY_PLAN_PRICE_MONTH = `$${MONTHLY_PRICE_USD}/month`;

/** "$15/mo" — short form for tight UI. */
export const MONTHLY_PLAN_PRICE_MO = `$${MONTHLY_PRICE_USD}/mo`;

/** Percent saved by paying yearly instead of monthly, e.g. 45 or 17. */
export function annualSavingsPct(annualUsd: number): number {
  return Math.round((1 - annualUsd / (MONTHLY_PRICE_USD * 12)) * 100);
}

/** The two billing plans a member can be on. */
export type MembershipPlan = 'annual' | 'monthly';

// ─── DOWNLOAD CAP ───────────────────────────────────────────
// Members may download this many DISTINCT guides per rolling window. Viewing
// in the in-app reader is never capped for members, and re-downloading a guide already
// taken inside the window is free. 20 is about five a week, still far above
// real use (no member has saved more than 3 in a month as of Oct 30 2026),
// while capping a pay-then-refund grab at a sixth of the library. Enforced server-side in
// /api/download/activity/[slug] via lib/activity-events.
export const DOWNLOAD_CAP_PER_WINDOW = 20;
export const DOWNLOAD_CAP_WINDOW_DAYS = 30;

// Monthly members get far fewer downloads in the same rolling window. A $15
// month with the full cap was a pay-once-and-grab-everything run (Oct 28 2026:
// trial upgraded, 10 guides saved, cancelled the same day). Reading stays
// unlimited on both plans; the gap is the reason to switch to yearly.
export const MONTHLY_DOWNLOAD_CAP_PER_WINDOW = 5;

// ─── TRIAL DAILY OPENINGS ───────────────────────────────────
// A free trial may open this many DIFFERENT guides in any 24 hours (opening one
// again is free). It only stops bulk copying: one trial opened 92 guides in a
// day in Dec 2026 and cancelled, while the busiest real family opened 20.
// Paying members have no limit. Enforced in app/api/view/activity/[slug] and
// app/(store)/account/view/[slug] via lib/activity-events.
export const TRIAL_DAILY_GUIDE_CAP = 25;

/** Distinct-guide download cap for a plan. Grants and annual get the full cap. */
export function downloadCapForPlan(plan: MembershipPlan): number {
  return plan === 'monthly' ? MONTHLY_DOWNLOAD_CAP_PER_WINDOW : DOWNLOAD_CAP_PER_WINDOW;
}

// ─── FREE TRIAL ─────────────────────────────────────────────
// New members start with a free trial (card required, $0 today, auto-converts
// via Stripe `trial_period_days`). During the trial they can VIEW every guide
// in the in-app reader but CANNOT download anything — downloading is the
// reason to convert to a paid membership. The view/download split is enforced
// server-side in /api/download/activity/[slug]. One trial per customer, ever:
// anyone with a prior subscription row checks out without a trial (see
// isTrialEligible in lib/access).
export const TRIAL_DAYS = 7;

// Active price for the current phase (in whole dollars).
export const MEMBERSHIP_PRICE_USD = IS_FOUNDER_PHASE
  ? FOUNDER_PRICE_USD
  : POST_FOUNDER_PRICE_USD;

// ─── DISPLAY HELPERS ────────────────────────────────────────
/** "$99" or "$129" — bare price with no /year suffix. */
export const MEMBERSHIP_PRICE = `$${MEMBERSHIP_PRICE_USD}`;

/** "$99/year" or "$129/year" — the most common rendering. */
export const MEMBERSHIP_PRICE_YEAR = `$${MEMBERSHIP_PRICE_USD}/year`;

/** "$99/yr" or "$129/yr" — short form for tight UI. */
export const MEMBERSHIP_PRICE_YR = `$${MEMBERSHIP_PRICE_USD}/yr`;

/** "$99.00" or "$129.00" — for receipts and Stripe price displays. */
export const MEMBERSHIP_PRICE_FORMATTED = `$${MEMBERSHIP_PRICE_USD}.00`;

/**
 * Per-month equivalent of the annual price, for conversion-moment framing.
 * The membership is billed once per year — this is a psychological display
 * only ("$8.25/mo, billed yearly"), never an actual monthly plan.
 * $99/yr → $8.25/mo · $129/yr → $10.75/mo.
 */
export const MEMBERSHIP_PRICE_MONTHLY_USD = MEMBERSHIP_PRICE_USD / 12;

/** "$8.25" or "$10.75" — bare per-month figure, no suffix. */
export const MEMBERSHIP_PRICE_MONTHLY = `$${MEMBERSHIP_PRICE_MONTHLY_USD.toFixed(2)}`;

/** "$8.25/month" or "$10.75/month" — per-month framing for CTAs. */
export const MEMBERSHIP_PRICE_MONTH = `${MEMBERSHIP_PRICE_MONTHLY}/month`;

// ─── COPY HELPERS ───────────────────────────────────────────
/** "Founder rate" during phase, empty string after. */
export const RATE_LABEL = IS_FOUNDER_PHASE ? 'Founder rate' : '';

/** "Founding member" during phase, "Member" after. */
export const TIER_LABEL = IS_FOUNDER_PHASE ? 'Founding member' : 'Member';

/** "Locked in for life" during phase, "" after. */
export const LOCKED_FOR_LIFE = IS_FOUNDER_PHASE ? 'Locked in for life' : '';

/** "founder rate" (lowercase, mid-sentence). */
export const RATE_LABEL_LOWER = IS_FOUNDER_PHASE ? 'founder rate' : '';

/** "founding member" (lowercase, mid-sentence). */
export const TIER_LABEL_LOWER = IS_FOUNDER_PHASE ? 'founding member' : 'member';

/** "Become a founding member" / "Become a member" CTA label. */
export const JOIN_CTA_LABEL = IS_FOUNDER_PHASE
  ? 'Become a founding member'
  : 'Join the membership';

/** Mid-sentence cohort pitch (or empty). */
export const COHORT_PITCH = IS_FOUNDER_PHASE
  ? `The first ${FOUNDER_CAP} members shape what this becomes.`
  : '';

/** Short cohort line for receipts / pills. */
export const COHORT_SHORT = IS_FOUNDER_PHASE ? `First ${FOUNDER_CAP}` : '';

/** Full price line, e.g. "$99/year (founder rate, locked in for life)". */
export const PRICE_FULL_LINE = IS_FOUNDER_PHASE
  ? `${MEMBERSHIP_PRICE_YEAR} (founder rate, locked in for life)`
  : `${MEMBERSHIP_PRICE_YEAR}`;

/** "Founder rate $99/year, locked in for life." for hero / sidebar callouts. */
export const FOUNDER_TAGLINE = IS_FOUNDER_PHASE
  ? `Founder rate ${MEMBERSHIP_PRICE_YEAR}, locked in for life.`
  : `${MEMBERSHIP_PRICE_YEAR} membership.`;

// ─────────────────────────────────────────────────────────────────────────────
// Runtime founder-phase helpers
//
// Async because they hit the DB. Used by:
//   - The membership checkout endpoint (picks $99 vs $129 price at runtime)
//   - The Stripe webhook (decides which welcome email variant to send)
//
// Kept out of SSR-rendered site copy on purpose — the static
// IS_FOUNDER_PHASE flag is the source of truth there to avoid a DB
// round-trip on every page render. When you're ready for the homepage,
// /join, etc. to also switch automatically, flip IS_FOUNDER_PHASE.
// ─────────────────────────────────────────────────────────────────────────────

/** Count of active membership subscriptions in the DB.  *  count too: they locked their rate at signup, so they hold a founder spot. */
export async function getActiveMemberCount(): Promise<number> {
  try {
    const { db } = await import('./db');
    const { subscriptions } = await import('./db/schema');
    const { inArray, sql } = await import('drizzle-orm');
    const rows = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(subscriptions)
      .where(inArray(subscriptions.status, ['active', 'trialing']));
    return rows[0]?.n ?? 0;
  } catch (err) {
    console.error('[membership] active member count failed:', err);
    // Fail-open to founder: don't accidentally lock new buyers out of $99
    // because the DB blipped.
    return 0;
  }
}

/**
 * Is the founder rate still available for a NEW signup right now?
 *   - Returns false if the static IS_FOUNDER_PHASE flag is off
 *   - Returns false if 120+ active members already exist
 *   - Otherwise true
 *
 * Call this in the checkout endpoint to pick the Stripe Price ID, and
 * in any webhook that needs a fresh check. Existing founders keep their
 * $99 rate via their stripePriceId regardless — this only governs NEW
 * checkouts.
 */
export async function isFounderPhaseOpen(): Promise<boolean> {
  // Checked on every call, not the module-level constant: a server instance
  // that started before the deadline must still stop selling $99 after it.
  if (!IS_FOUNDER_PHASE || founderDeadlinePassed()) return false;
  const count = await getActiveMemberCount();
  return count < FOUNDER_CAP;
}
