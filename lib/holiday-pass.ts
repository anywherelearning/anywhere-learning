/**
 * Holiday pass (Dec 2026, Elise Galperin's Facebook group): 14 days free, $79
 * for the first year, then the $99 founder rate for life. The promotion code
 * lives at Stripe (scripts/create-holiday-pass.ts) and checkout reads the real
 * trial length from its metadata. This is the copy side: /holiday,
 * /get-started and /checkout/success use it so they promise the same thing.
 */

import { COOP_OFFER } from '@/lib/coop-offer';

export const HOLIDAY_PASS = {
  code: 'HOLIDAYPASS',
  source: 'partner-elise',
  /** Same as the code's `trial_days` metadata at Stripe. */
  trialDays: 14,
  priceUsd: COOP_OFFER.priceUsd,
  /** Same moment as the Stripe code's expiry: Wed Dec 23 2026, 8 AM UTC-6. */
  endsAt: new Date('2026-12-23T14:00:00Z'),
} as const;

/** True when this code is the holiday pass and it can still be used. */
export function isHolidayPassCode(code: string | null | undefined, now: Date = new Date()): boolean {
  return (code || '').trim().toUpperCase() === HOLIDAY_PASS.code && now < HOLIDAY_PASS.endsAt;
}
