/**
 * A Reason to Learn: 6 Weeks of Real-World Learning with Amelie.
 * The paid 6-week group program (plan: ~/Desktop/Anywhere Learning/Business &
 * Strategy/GROUP-PROGRAM-PLAN-2027.md). Name, tag and labels live in
 * REASON_TO_LEARN (lib/workshop.ts); this file holds the sales side:
 * sign-up window, prices, the six weeks, and the live seat count.
 *
 * /a-reason-to-learn switches on its own:
 *   before OPENS_AT  -> "tell me when it opens" (interest list)
 *   OPENS..CLOSES    -> sales page + checkout (cap 15 families)
 *   after CLOSES_AT  -> "sign-ups are closed", waitlist for the next group
 *
 * Checkout: POST /api/checkout/reason-to-learn. The Stripe webhook records the
 * seat in program_enrollments, gives new families a 12-month access grant,
 * and sends the confirmation email (handleProgramPurchase).
 */

import { and, eq, isNull, sql } from 'drizzle-orm';
import { db } from '@/lib/db';
import { programEnrollments } from '@/lib/db/schema';
import { REASON_TO_LEARN } from '@/lib/workshop';

export { REASON_TO_LEARN };

/** First group. The second group gets its own id and dates. */
export const RTL_COHORT = '2027-02';

/** Wed Jan 13 2027, 12:00 AM Eastern. */
export const RTL_OPENS_AT = new Date('2027-01-13T05:00:00Z');
/** Tue Jan 26 2027, 11:59 PM Eastern (the first minute of Jan 27). */
export const RTL_CLOSES_AT = new Date('2027-01-27T05:00:00Z');
export const RTL_CLOSES_LABEL = 'Tuesday, January 26 at 11:59 PM ET';
/** Full refund until the end of week 1. */
export const RTL_REFUND_LABEL = 'Tuesday, February 9';
export const RTL_CALLS_LABEL = 'Tuesdays at 8:00 PM ET';
export const RTL_CALL_DATES = ['Feb 2', 'Feb 9', 'Feb 16', 'Feb 23', 'Mar 2', 'Mar 9'];
/** Each Tuesday call explains the coming week; its guide email goes out right after the call (Wed to Tue weeks, Dec 11 2026).
 *  Optional show-and-tell after week 6 (added Dec 11 2026). */
export const RTL_WRAPUP_DATE = 'Mar 16';
export const RTL_WRAPUP_LABEL = 'Tuesday, March 16 at 8:00 PM ET';

export const RTL_PRICE = {
  /** New families, first group: pay in full. */
  newFull: 247,
  /** $247 minus the $129 membership they already have (set Dec 11 2026). */
  member: 117,
} as const;

/** Months of membership a new family gets with the program. */
export const RTL_MEMBERSHIP_MONTHS = 12;

export type RtlTier = 'new' | 'member';
/** One payment only (the 2-payment option was dropped Dec 11 2026). */
export type RtlPlan = 'full';

export type RtlPhase = 'interest' | 'open' | 'closed';

export function rtlPhase(now: Date = new Date()): RtlPhase {
  if (now < RTL_OPENS_AT) return 'interest';
  if (now < RTL_CLOSES_AT) return 'open';
  return 'closed';
}

export interface RtlWeek {
  week: number;
  dates: string;
  title: string;
  /** Guide slug (cover at /products/{slug}.jpg). Null for "your kid's choice". */
  slug: string | null;
  builds: string;
  blurb: string;
}

export const RTL_WEEKS: RtlWeek[] = [
  {
    week: 1,
    dates: 'Feb 3 to 9',
    title: 'Scavenger Hunt Designer',
    slug: 'scavenger-hunt-designer',
    builds: 'Writing clear clues, mapping a route, running an event',
    blurb: 'A fun first win. Your kid designs a real hunt for the family: the theme, the riddles, the route and the rules. Then they run it.',
  },
  {
    week: 2,
    dates: 'Feb 10 to 16',
    title: 'Kitchen Math & Meal Planning',
    slug: 'kitchen-math-challenge',
    builds: 'Servings, package prices, planning a real meal',
    blurb: 'Your kid plans and shops for a real family meal. The math shows up because dinner depends on it.',
  },
  {
    week: 3,
    dates: 'Feb 17 to 23',
    title: 'Mini Movie',
    slug: 'mini-movie',
    builds: 'Writing a script, planning scenes, performing for an audience',
    blurb: 'Your kid writes, directs and stars in their own short movie, stop-motion or live show, then holds a premiere.',
  },
  {
    week: 4,
    dates: 'Feb 24 to Mar 2',
    title: 'Community Tour Guide',
    slug: 'community-tour-guide',
    builds: 'Researching local stories, drawing a route, speaking to a group',
    blurb: 'Your kid digs up the stories of a place they walk past every day, then leads a real tour. Your street, a park, or even your own house.',
  },
  {
    week: 5,
    dates: 'Mar 3 to 9',
    title: 'Shark Tank Style Pitch',
    slug: 'shark-tank-pitch',
    builds: 'Costs and profit, a one-minute pitch, a real written deal',
    blurb: 'The stretch week. Your kid builds the numbers for a business idea, pitches it to a panel of family sharks, and signs a real deal.',
  },
  {
    week: 6,
    dates: 'Mar 10 to 16',
    title: "Your kid's choice",
    slug: null,
    builds: 'Choosing and leading their own project',
    blurb: 'They pick any guide from the library and lead it. You only coach. You finish knowing you can do this on your own.',
  },
];

/** Seats taken in the current group (paid, not refunded). */
export async function rtlSeatsTaken(cohort: string = RTL_COHORT): Promise<number> {
  try {
    const rows = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(programEnrollments)
      .where(and(eq(programEnrollments.cohort, cohort), isNull(programEnrollments.refundedAt)));
    return rows[0]?.n ?? 0;
  } catch (err) {
    console.error('[reason-to-learn] seat count failed:', err);
    return 0;
  }
}

export async function rtlSeatsLeft(cohort: string = RTL_COHORT): Promise<number> {
  return Math.max(0, REASON_TO_LEARN.capFamilies - (await rtlSeatsTaken(cohort)));
}
