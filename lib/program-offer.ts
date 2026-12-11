/**
 * Home education program codes (Dec 2026, Alberta first): each supervising
 * program (By Design, WISDOM, T.H.E.E. ...) gets its own promotion code worth
 * 20% off the first year of the yearly plan. Unlike co-op codes they don't
 * end with the founder phase: programs plan resources for a whole school
 * year, so a code has to keep working after Jan 12 2027 (20% off whichever
 * yearly price is current). All codes share one Stripe coupon, so Stripe's
 * redemption count per code says how many families each program brought.
 *
 * Families join through /start-trial?plan=annual&code=<CODE> (the /alberta
 * page links them), and checkout applies the code. Typing it on the Stripe
 * page works too.
 *
 * Create a program's code with scripts/create-program-code.ts.
 */

export const PROGRAM_OFFER = {
  slug: 'program',
  couponId: 'program-20-first-year',
  percentOff: 20,
  maxFamiliesPerCode: 200,
} as const;
