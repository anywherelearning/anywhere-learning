/**
 * Streams an activity PDF for the in-app viewer (same-origin, inline only).
 *
 * Exists so trial members can READ any guide without ever being handed the
 * Vercel Blob URL — the in-app viewer fetches from here and renders pages to
 * canvas. Authorization mirrors the download endpoint's view rules:
 *   member/trial → any activity, guest/signed-out → 403/401 JSON (this
 *   endpoint is XHR-only). A trial past its daily openings gets a 429; the
 *   viewer page shows the friendly version before it ever gets here.
 *
 * A determined user can still capture bytes from the network tab; the goal
 * is removing the one-click "download" button the native PDF viewer offers,
 * not DRM.
 */

import { NextRequest, NextResponse, after } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getAccessContextForClerkId } from '@/lib/access';
import { getActivityBlobUrl } from '@/lib/activity-blob-urls';
import { getTrialViewAllowance, logActivityEvent } from '@/lib/activity-events';
import { relaxedLimiter, checkRateLimit } from '@/lib/rate-limit';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const limited = await checkRateLimit(req, relaxedLimiter());
  if (limited) return limited;

  const { slug } = await params;

  let clerkId: string | null = null;
  try {
    const a = await auth();
    clerkId = a.userId;
  } catch {
    /* Clerk not configured */
  }
  if (!clerkId) {
    return NextResponse.json({ error: 'Sign in required' }, { status: 401 });
  }

  const access = await getAccessContextForClerkId(clerkId);
  if (access.tier === 'guest' || !access.userId) {
    return NextResponse.json({ error: 'Membership required' }, { status: 403 });
  }

  const blobUrl = getActivityBlobUrl(slug);
  if (!blobUrl) {
    return NextResponse.json({ error: 'Activity not found' }, { status: 404 });
  }

  if (access.tier === 'trial' && !(await getTrialViewAllowance(access.userId, slug)).allowed) {
    return NextResponse.json({ error: 'Daily trial limit reached' }, { status: 429 });
  }

  // One row per reader open. Member views are never capped; this is for the stats
  // (what people actually read) and so a bulk-download run shows up next to
  // normal use in scripts/download-stats.ts.
  const ipAddress = req.headers.get('x-forwarded-for');
  const { userId, tier } = access;
  after(() => logActivityEvent({ userId, slug, kind: 'view', tier, ipAddress }));

  const upstream = await fetch(blobUrl);
  if (!upstream.ok) {
    return NextResponse.json({ error: 'Could not load the guide' }, { status: 502 });
  }

  // Buffer the PDF fully, then return it. We previously streamed
  // `upstream.body` (a web ReadableStream) directly, which stalled on Vercel:
  // the headers (incl. Content-Length) arrived but the body never flowed, so
  // pdf.js hung with a blank viewer. Buffering to an ArrayBuffer sidesteps the
  // serverless streaming quirk. Guides are a few MB, well within limits, and
  // this endpoint is only hit by the in-app viewer (one request per open).
  const buf = await upstream.arrayBuffer();
  return new NextResponse(buf, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline',
      // Private: never cache a member-gated file on shared caches.
      'Cache-Control': 'private, max-age=0, no-store',
    },
  });
}

/**
 * The step reader shows a guide from its content file instead of the PDF, so
 * it never calls GET above. It posts here once per open so reads are still
 * counted the same way.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const limited = await checkRateLimit(req, relaxedLimiter());
  if (limited) return limited;

  const { slug } = await params;
  let clerkId: string | null = null;
  try {
    clerkId = (await auth()).userId;
  } catch {
    /* Clerk not configured */
  }
  if (!clerkId) return NextResponse.json({ error: 'Sign in required' }, { status: 401 });

  const access = await getAccessContextForClerkId(clerkId);
  if (access.tier === 'guest' || !access.userId) {
    return NextResponse.json({ error: 'Membership required' }, { status: 403 });
  }
  if (!getActivityBlobUrl(slug)) return NextResponse.json({ error: 'Activity not found' }, { status: 404 });

  if (access.tier === 'trial' && !(await getTrialViewAllowance(access.userId, slug)).allowed) {
    return NextResponse.json({ error: 'Daily trial limit reached' }, { status: 429 });
  }

  const ipAddress = req.headers.get('x-forwarded-for');
  const { userId, tier } = access;
  after(() => logActivityEvent({ userId, slug, kind: 'view', tier, ipAddress }));
  return new NextResponse(null, { status: 204 });
}
