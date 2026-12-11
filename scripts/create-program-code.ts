/**
 * Create a home education program's promotion code (and, the first time, the
 * shared 20%-off-the-first-year coupon). See lib/program-offer.ts.
 *
 *   node --env-file=.env.local node_modules/.bin/tsx scripts/create-program-code.ts BYDESIGN20 "By Design (Summit West)"
 *
 * Idempotent: an existing coupon or code is reused and reported.
 * Families then join through https://anywherelearning.co/start-trial?plan=annual&code=<CODE>.
 */

import { stripe } from '@/lib/stripe';
import { STRIPE_PRICES, requirePriceId } from '@/lib/stripe-prices';
import { PROGRAM_OFFER } from '@/lib/program-offer';
import { sanitizeCoopCode } from '@/lib/coop-offer';

const code = sanitizeCoopCode(process.argv[2]);
const programName = (process.argv[3] || '').trim();
if (!process.env.STRIPE_SECRET_KEY || !code || !programName) {
  console.error('Usage: node --env-file=.env.local node_modules/.bin/tsx scripts/create-program-code.ts CODE "Program name"');
  process.exit(1);
}

async function productOf(priceId: string): Promise<string> {
  const price = await stripe.prices.retrieve(priceId);
  return typeof price.product === 'string' ? price.product : price.product.id;
}

async function ensureCoupon() {
  try {
    const coupon = await stripe.coupons.retrieve(PROGRAM_OFFER.couponId);
    console.log(`Coupon "${coupon.id}" already exists (${coupon.percent_off}% off, ${coupon.duration})`);
    return;
  } catch (err: unknown) {
    if ((err as { code?: string }).code !== 'resource_missing') throw err;
  }
  // Both yearly products (founder now, standard after the founder phase), never monthly.
  const products = [
    await productOf(requirePriceId(STRIPE_PRICES.MEMBERSHIP_FOUNDER, 'Membership Founder')),
    await productOf(requirePriceId(STRIPE_PRICES.MEMBERSHIP_STANDARD, 'Membership Standard')),
  ];
  // `repeating` 12 months, not `once`: the discount attaches during the free
  // trial, so 12 months covers the first yearly invoice at trial end and has
  // run out by the first renewal.
  const coupon = await stripe.coupons.create({
    id: PROGRAM_OFFER.couponId,
    percent_off: PROGRAM_OFFER.percentOff,
    duration: 'repeating',
    duration_in_months: 12,
    name: `Home education program: ${PROGRAM_OFFER.percentOff}% off the first year`,
    applies_to: { products: [...new Set(products)] },
    metadata: { campaign: 'program_2026' },
  });
  console.log(`Created coupon "${coupon.id}" (${PROGRAM_OFFER.percentOff}% off the first year, products ${products.join(', ')})`);
}

async function main() {
  console.log(`Stripe mode: ${process.env.STRIPE_SECRET_KEY!.startsWith('sk_live_') ? 'LIVE' : 'TEST'}`);
  await ensureCoupon();

  const existing = await stripe.promotionCodes.list({ code: code!, active: true, limit: 1 });
  if (existing.data[0]) {
    const p = existing.data[0];
    console.log(`Code ${p.code} already exists (${p.times_redeemed}/${p.max_redemptions ?? '∞'} used, active: ${p.active})`);
    return;
  }
  const promo = await stripe.promotionCodes.create({
    coupon: PROGRAM_OFFER.couponId,
    code: code!,
    max_redemptions: PROGRAM_OFFER.maxFamiliesPerCode,
    metadata: { program: programName },
  });
  console.log(`Created code ${promo.code} for ${programName} (max ${PROGRAM_OFFER.maxFamiliesPerCode}, no end date)`);
  console.log(`Family link: https://anywherelearning.co/start-trial?plan=annual&code=${code}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
