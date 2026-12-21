/**
 * First-year prices for offer subscriptions, shared by the Stripe webhook's
 * emails and the member area, so nobody on an offer is quoted the full price.
 */

import { FOUNDER_PRICE_USD, POST_FOUNDER_PRICE_USD } from '@/lib/membership';
import { FALL_OFFER, FALL_OFFER_PRICE_USD } from '@/lib/fall-offer';
import { BLACK_FRIDAY_OFFER, BLACK_FRIDAY_PRICE_USD } from '@/lib/black-friday';
import { COOP_OFFER } from '@/lib/coop-offer';
import { PROGRAM_OFFER } from '@/lib/program-offer';
import { OWNER_OFFER } from '@/lib/skills-map';

/** Discounted first-year price ('fall', 'bf' and 'coop' $79, 'map' and 'program' 20% off). Undefined without an offer. */
export function offerFirstYearPrice(offer: string | undefined, isFounder: boolean): string | undefined {
  if (offer === FALL_OFFER.slug) return `$${FALL_OFFER_PRICE_USD}`;
  if (offer === BLACK_FRIDAY_OFFER.slug) return `$${BLACK_FRIDAY_PRICE_USD}`;
  if (offer === COOP_OFFER.slug) return `$${COOP_OFFER.priceUsd}`;
  if (offer === OWNER_OFFER.slug || offer === PROGRAM_OFFER.slug) {
    const base = isFounder ? FOUNDER_PRICE_USD : POST_FOUNDER_PRICE_USD;
    const pct = offer === PROGRAM_OFFER.slug ? PROGRAM_OFFER.percentOff : OWNER_OFFER.percentOff;
    return `$${(Math.round(base * (100 - pct)) / 100).toFixed(2)}`;
  }
  return undefined;
}

/**
 * Price label for a yearly TRIAL member: "$79 for your first year, then
 * $99/year" when their subscription carries an offer, else the plain yearly
 * price. The offer lives only on the Stripe subscription, so this makes one
 * Stripe call; any failure falls back to the plain price.
 */
export async function trialPriceLabel(stripeSubscriptionId: string | null, yearlyPrice: string): Promise<string> {
  if (!stripeSubscriptionId) return yearlyPrice;
  try {
    const { stripe } = await import('@/lib/stripe');
    const sub = await stripe.subscriptions.retrieve(stripeSubscriptionId);
    const first = offerFirstYearPrice(sub.metadata?.offer, sub.metadata?.founder_phase === 'true');
    return first ? `${first} for your first year, then ${yearlyPrice}` : yearlyPrice;
  } catch (err) {
    console.error('[offer-price] trial price lookup failed:', err);
    return yearlyPrice;
  }
}
