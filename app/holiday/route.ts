/**
 * GET /holiday: the short link for the Dec 2026 holiday pass in Elise
 * Galperin's Facebook group (code HOLIDAYPASS, see scripts/create-holiday-pass.ts).
 * Sends the family into the yearly trial with the code and the partner source.
 * Once the code's 48 hours are over, the link lands on the homepage's
 * membership section instead of a checkout that no longer has the offer.
 */

import { NextRequest, NextResponse } from 'next/server';

const CODE = 'HOLIDAYPASS';
const SOURCE = 'partner-elise';
/** Same moment as the Stripe code's expiry: Wed Dec 23 2026, 8 AM UTC-6. */
const ENDS_AT = new Date('2026-12-23T14:00:00Z');

export async function GET(req: NextRequest) {
  const origin = (process.env.NEXT_PUBLIC_URL || req.nextUrl.origin).replace(/\/$/, '');
  const target =
    Date.now() < ENDS_AT.getTime()
      ? `/start-trial?plan=annual&code=${CODE}&source=${SOURCE}`
      : `/?source=${SOURCE}#membership`;
  return NextResponse.redirect(`${origin}${target}`, 303);
}
