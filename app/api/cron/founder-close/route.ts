/**
 * One-time cron: refresh every cached page right after the founder rate closes.
 *
 * IS_FOUNDER_PHASE (lib/membership.ts) is worked out when a page renders, so
 * pages generated before the deadline would keep showing "$99 founder rate".
 * Vercel Cron hits this a few minutes after FOUNDER_CLOSES_AT (vercel.json)
 * and it purges the whole page cache, so the next visit renders the $129 copy.
 * Checkout doesn't depend on this: it checks the time on every request.
 *
 * Outside the 2 days after the deadline it does nothing, so the yearly cron
 * firing again in 2028 is harmless.
 */

import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { FOUNDER_CLOSES_AT, founderDeadlinePassed } from '@/lib/membership';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = req.headers.get('authorization');
  if (process.env.CRON_SECRET && auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const now = Date.now();
  const withinWindow = founderDeadlinePassed(now) && now - FOUNDER_CLOSES_AT.getTime() < 2 * 86400000;
  const force = req.nextUrl.searchParams.get('force') === '1';
  if (!withinWindow && !force) {
    return NextResponse.json({ ok: true, revalidated: false, reason: 'outside the close window' });
  }
  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true, revalidated: true, at: new Date(now).toISOString() });
}
