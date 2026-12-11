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
/**
 * Members get a 48-hour head start: Jan 13 and 14 only paid members can join.
 * Fri Jan 15 2027, 12:00 AM Eastern, it opens to everyone.
 */
export const RTL_PUBLIC_OPENS_AT = new Date('2027-01-15T05:00:00Z');
export const RTL_PUBLIC_OPENS_LABEL = 'Friday, January 15';

/** Tue Jan 26 2027, 11:59 PM Eastern (the first minute of Jan 27). */
export const RTL_CLOSES_AT = new Date('2027-01-27T05:00:00Z');
export const RTL_CLOSES_LABEL = 'Tuesday, January 26 at 11:59 PM ET';
/** Full refund until the end of week 1. */
export const RTL_REFUND_LABEL = 'Sunday, February 7';
export const RTL_CALLS_LABEL = 'Tuesdays at 8:00 PM ET';
export const RTL_CALL_DATES = ['Feb 2', 'Feb 9', 'Feb 16', 'Feb 23', 'Mar 2', 'Mar 9'];

export const RTL_PRICE = {
  /** New families, first group: pay in full. */
  newFull: 247,
  /** Current members (they already have the library). */
  /** $247 minus the $129 membership they already have (set Dec 11 2026). */
  member: 117,
} as const;

/** Months of membership a new family gets with the program. */
export const RTL_MEMBERSHIP_MONTHS = 12;

export type RtlTier = 'new' | 'member';
/** One payment only (the 2-payment option was dropped Dec 11 2026). */
export type RtlPlan = 'full';

export type RtlPhase = 'interest' | 'open' | 'closed';

/** True during the members-only head start (Jan 13 and 14). */
export function rtlMembersOnly(now: Date = new Date()): boolean {
  return now >= RTL_OPENS_AT && now < RTL_PUBLIC_OPENS_AT;
}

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
    dates: 'Feb 1 to 7',
    title: 'My Review Column',
    slug: 'my-review-column',
    builds: 'Opinion writing, giving reasons, scoring out of 100',
    blurb: 'A quick win with no materials. Your kid tastes, rates and writes real reviews for a real reader.',
  },
  {
    week: 2,
    dates: 'Feb 8 to 14',
    title: 'Kitchen Math & Meal Planning',
    slug: 'kitchen-math-challenge',
    builds: 'Servings, package prices, planning a real meal',
    blurb: 'Your kid plans and shops for a real family meal. The math shows up because dinner depends on it.',
  },
  {
    week: 3,
    dates: 'Feb 15 to 21',
    title: 'Teach It to Learn It',
    slug: 'teach-it-to-learn-it',
    builds: 'Explaining, putting steps in order, speaking with confidence',
    blurb: 'Your kid becomes the teacher. You find out what they really know, and so do they.',
  },
  {
    week: 4,
    dates: 'Feb 22 to 28',
    title: 'Fix-It Detective',
    slug: 'fix-it-detective',
    builds: 'Problem solving, testing, using real tools',
    blurb: 'A real problem in your house, from the wobbly chair to the dripping tap. Describe it, test it, fix it.',
  },
  {
    week: 5,
    dates: 'Mar 1 to 7',
    title: 'Market Stall Pitch',
    slug: 'market-stall-pitch',
    builds: 'Pricing, persuasive writing, speaking to real people',
    blurb: 'The stretch week. Your kid makes something, prices it and sells it to family and neighbours.',
  },
  {
    week: 6,
    dates: 'Mar 8 to 14',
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
