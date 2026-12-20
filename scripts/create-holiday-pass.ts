/**
 * Create a short-lived "holiday pass" promotion code (Dec 2026, Elise's
 * Facebook group): 14 days free, then $79 for the first year, then the $99
 * founder rate for life. It reuses the co-op coupon (lib/coop-offer.ts), so
 * pricing, the founder price after Jan 12 and the monthly-plan guard all work
 * the same; the code's `trial_days` and `label` metadata give it the longer
 * trial and its own name on the Stripe page (lib/membership-checkout.ts).
 *
 *   node --env-file=.env.local node_modules/.bin/tsx scripts/create-holiday-pass.ts HOLIDAYPASS 2026-12-23T14:00:00Z "Elise Galperin group"
 *
 * Args: CODE, expiry (ISO), source. Max 100 families.
 * Idempotent: an existing code is reported, not recreated.
 * The 14 days only apply through the link
 * https://anywherelearning.co/start-trial?plan=annual&code=<CODE> (a code
 * typed on the Stripe page gets the $79 price with the normal 7-day trial).
 */

import { stripe } from '@/lib/stripe';
import { COOP_OFFER, sanitizeCoopCode } from '@/lib/coop-offer';

const TRIAL_DAYS = 14;
const MAX_FAMILIES = 100;

const code = sanitizeCoopCode(process.argv[2]);
const expires = new Date(process.argv[3] || '');
const source = (process.argv[4] || '').trim();
if (!process.env.STRIPE_SECRET_KEY || !code || isNaN(expires.getTime()) || !source) {
  console.error('Usage: ... scripts/create-holiday-pass.ts CODE 2026-12-23T14:00:00Z "Source"');
  process.exit(1);
}
if (expires.getTime() < Date.now()) {
  console.error('Expiry is in the past.');
  process.exit(1);
}

async function main() {
  console.log(`Stripe mode: ${process.env.STRIPE_SECRET_KEY!.startsWith('sk_live_') ? 'LIVE' : 'TEST'}`);
  await stripe.coupons.retrieve(COOP_OFFER.couponId); // throws if the co-op coupon is missing

  const existing = await stripe.promotionCodes.list({ code: code!, limit: 1 });
  if (existing.data[0]) {
    const p = existing.data[0];
    console.log(`Code ${p.code} already exists (${p.times_redeemed}/${p.max_redemptions ?? '∞'} used, active: ${p.active}, expires ${p.expires_at ? new Date(p.expires_at * 1000).toISOString() : 'never'})`);
    return;
  }
  const promo = await stripe.promotionCodes.create({
    coupon: COOP_OFFER.couponId,
    code: code!,
    max_redemptions: MAX_FAMILIES,
    expires_at: Math.floor(expires.getTime() / 1000),
    metadata: { label: 'Holiday pass', trial_days: String(TRIAL_DAYS), source },
  });
  console.log(`Created ${promo.code}: ${TRIAL_DAYS} days free, $${COOP_OFFER.priceUsd} first year, max ${MAX_FAMILIES}, expires ${expires.toISOString()}`);
  console.log(`Link: https://anywherelearning.co/start-trial?plan=annual&code=${code}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
