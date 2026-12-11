/**
 * POST /api/checkout/reason-to-learn: the "Get your spot" buttons on
 * /a-reason-to-learn.
 *
 * Form fields:
 *   tier  'new' | 'member'   members pay $117 and must be signed in
 *
 * Opens Stripe Checkout for one payment ($247 new family, $117 member).
 * Jan 13 and 14 are members only (rtlMembersOnly); new families from Jan 15.
 *
 * The webhook (handleProgramPurchase) records the seat, gives new families a
 * 12-month membership grant and sends the confirmation email. Sign-ups must be
 * open (rtlPhase) and a seat must be left (15 max).
 */

import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { stripe } from '@/lib/stripe';
import { standardLimiter, checkRateLimit } from '@/lib/rate-limit';
import { metaMatchToMetadata, userDataFromRequest } from '@/lib/meta-capi';
import { getAccessContextForClerkId } from '@/lib/access';
import {
  REASON_TO_LEARN,
  RTL_COHORT,
  RTL_PRICE,
  rtlPhase,
  rtlMembersOnly,
  RTL_PUBLIC_OPENS_LABEL,
  rtlSeatsLeft,
  type RtlPlan,
  type RtlTier,
} from '@/lib/reason-to-learn';

export const dynamic = 'force-dynamic';

const PAGE = '/a-reason-to-learn';

function getSiteOrigin(req: NextRequest): string {
  if (process.env.NEXT_PUBLIC_URL) return process.env.NEXT_PUBLIC_URL.replace(/\/$/, '');
  const proto = req.headers.get('x-forwarded-proto') || 'http';
  const host = req.headers.get('host') || 'localhost:3000';
  return `${proto}://${host}`;
}

/** Local dev can test checkout before Jan 13 (?preview=open or ?preview=members on the page). */
function devPreview(form: FormData): boolean {
  return process.env.NODE_ENV !== 'production' && ['open', 'members'].includes(String(form.get('preview') ?? ''));
}

async function signedIn(): Promise<{ clerkId: string; email: string } | null> {
  try {
    const { auth, currentUser } = await import('@clerk/nextjs/server');
    const a = await auth();
    if (!a.userId) return null;
    const u = await currentUser();
    return { clerkId: a.userId, email: u?.emailAddresses?.[0]?.emailAddress?.toLowerCase() ?? '' };
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  const limited = await checkRateLimit(req, standardLimiter());
  if (limited) return limited;

  const origin = getSiteOrigin(req);
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.redirect(`${origin}${PAGE}?error=${encodeURIComponent('Something went wrong. Please try again.')}#join`, 303);
  }
  const preview = devPreview(form);
  const previewQs = preview ? `preview=${String(form.get('preview'))}` : '';
  const back = (error: string) =>
    NextResponse.redirect(`${origin}${PAGE}?${previewQs ? `${previewQs}&` : ''}error=${encodeURIComponent(error)}#join`, 303);

  if (rtlPhase() !== 'open' && !preview) {
    return back(rtlPhase() === 'interest' ? 'Sign-ups open on January 13.' : 'Sign-ups for this group are closed.');
  }

  let tier: RtlTier = String(form.get('tier')) === 'member' ? 'member' : 'new';

  if ((await rtlSeatsLeft()) <= 0) {
    return back(`All ${REASON_TO_LEARN.capFamilies} spots are taken. Add your email below and you'll hear first about the next group.`);
  }

  // Members: their price needs a signed-in, paid membership (a trial doesn't
  // count, it hasn't been paid for yet). A signed-in member who clicked the
  // new-family button still gets the member price.
  const who = await signedIn();
  let isMember = false;
  if (who) {
    const ctx = await getAccessContextForClerkId(who.clerkId);
    isMember = ctx.tier === 'member';
  }
  if (tier === 'member' && !isMember) {
    if (!who) {
      const after = `${PAGE}${previewQs ? `?${previewQs}` : ''}#join`;
      return NextResponse.redirect(`${origin}/sign-in?redirect_url=${encodeURIComponent(after)}`, 303);
    }
    return back("We couldn't find a paid membership on this account. Sign in with the email you joined with, or choose the new family price.");
  }
  if (isMember) tier = 'member';

  // Members' head start: new families can join from Jan 15.
  const membersOnly = preview ? String(form.get('preview')) === 'members' : rtlMembersOnly();
  if (membersOnly && tier !== 'member') {
    return back(`Members get first pick until ${RTL_PUBLIC_OPENS_LABEL}. Sign-ups open to everyone that day.`);
  }
  const finalPlan: RtlPlan = 'full';

  const productName = `${REASON_TO_LEARN.name}: ${REASON_TO_LEARN.subtitle}`;
  const description =
    tier === 'member'
      ? `${REASON_TO_LEARN.runsLabel}, 2027. Member price: you already have the library.`
      : `${REASON_TO_LEARN.runsLabel}, 2027. Includes a full year of the Anywhere Learning membership.`;
  const image = 'https://anywherelearning.co/products/my-review-column.jpg';

  const metadata: Stripe.MetadataParam = {
    kind: 'rtl',
    cohort: RTL_COHORT,
    tier,
    plan: finalPlan,
    ...(who?.clerkId ? { clerk_id: who.clerkId } : {}),
    ...metaMatchToMetadata(userDataFromRequest(req)),
  };

  const common = {
    success_url: `${origin}${PAGE}/thanks?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}${PAGE}${previewQs ? `?${previewQs}` : ''}#join`,
    ...(who?.email ? { customer_email: who.email } : {}),
    billing_address_collection: 'auto' as const,
    metadata,
    custom_text: {
      submit: {
        message: 'Full refund until the end of week 1 (Sunday, February 7).',
      },
    },
  };

  try {
    let session: Stripe.Checkout.Session;
    {
      const amount = tier === 'member' ? RTL_PRICE.member : RTL_PRICE.newFull;
      session = await stripe.checkout.sessions.create({
        ...common,
        mode: 'payment',
        customer_creation: 'always',
        payment_intent_data: { metadata, description: productName },
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: 'usd',
              unit_amount: amount * 100,
              product_data: { name: productName, description, images: [image] },
            },
          },
        ],
      });
    }
    if (session.url) return NextResponse.redirect(session.url, 303);
  } catch (err) {
    console.error('[checkout/reason-to-learn]', err);
  }
  return back('We could not open checkout. Please try again in a moment.');
}
