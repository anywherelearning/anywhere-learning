/**
 * GET /holiday: the short link for the Dec 2026 holiday pass in Elise
 * Galperin's Facebook group (code HOLIDAYPASS, see scripts/create-holiday-pass.ts).
 * Sends the family into the yearly trial with the code and the partner source.
 * Once the code's 48 hours are over, the link lands on the homepage's
 * membership section instead of a checkout that no longer has the offer.
 */

import { NextRequest, NextResponse } from 'next/server';
import { HOLIDAY_PASS } from '@/lib/holiday-pass';

export async function GET(req: NextRequest) {
  const origin = (process.env.NEXT_PUBLIC_URL || req.nextUrl.origin).replace(/\/$/, '');
  const target =
    Date.now() < HOLIDAY_PASS.endsAt.getTime()
      ? `/start-trial?plan=annual&code=${HOLIDAY_PASS.code}&source=${HOLIDAY_PASS.source}`
      : `/?source=${HOLIDAY_PASS.source}#membership`;
  return NextResponse.redirect(`${origin}${target}`, 303);
}
