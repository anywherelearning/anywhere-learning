/**
 * GET /start-trial — the direct-link funnel behind every "Start free trial"
 * CTA on the site (nav pill, shop banners, blog footers, etc).
 *
 * One link, four outcomes:
 *   - no ?plan yet          → /choose-plan (Stripe can't switch plans
 *     mid-session, so the yearly/monthly choice must happen before the
 *     checkout session is created)
 *   - signed out            → /get-started (email only) → POST here → Stripe
 *   - signed in, eligible   → straight to Stripe Checkout
 *   - already member/trial  → their library
 *
 * The homepage carries the membership pitch, reachable from the "Membership" nav
 * item; action CTAs skip it entirely.
 */

import { NextRequest, NextResponse, after } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import { standardLimiter, strictLimiter, checkRateLimit } from '@/lib/rate-limit';
import { getClerk } from '@/lib/member-provision';
import { createMembershipCheckout } from '@/lib/membership-checkout';
import { OFFER_COOKIE } from '@/lib/fall-offer';
import { BLACK_FRIDAY_OFFER, BLACK_FRIDAY_PRICE_USD, isBlackFridayActive } from '@/lib/black-friday';
import { FOUNDER_PRICE_USD, MONTHLY_PRICE_USD } from '@/lib/membership';
import { OWNER_OFFER, OWNER_OFFER_HOURS } from '@/lib/skills-map';
import { sendMetaEvent, userDataFromRequest } from '@/lib/meta-capi';
import { applyAndRemoveTags } from '@/lib/convertkit';
import { SOURCE_COOKIE, sanitizeSource } from '@/lib/attribution';
import { COOP_CODE_COOKIE, sanitizeCoopCode } from '@/lib/coop-offer';

export const dynamic = 'force-dynamic';

function getSiteOrigin(req: NextRequest): string {
  if (process.env.NEXT_PUBLIC_URL) return process.env.NEXT_PUBLIC_URL.replace(/\/$/, '');
  const proto = req.headers.get('x-forwarded-proto') || 'http';
  const host = req.headers.get('host') || 'localhost:3000';
  return `${proto}://${host}`;
}

export async function GET(req: NextRequest) {
  // Client-side router requests (an RSC navigation or a <Link> prefetch) must
  // not create a Stripe session. After sign-up, Clerk navigates back here with
  // the Next router: its RSC fetch ran this whole handler (session #1), then
  // the cross-origin redirect to Stripe failed and Next retried as a full page
  // load (session #2). Every signup produced two sessions, two expired
  // webhooks and two InitiateCheckout events. An empty 204 makes Next fall
  // back to a hard navigation straight away, which is the one request that
  // does the work.
  if (req.headers.get('rsc') === '1' || req.headers.has('next-router-prefetch')) {
    return new NextResponse(null, { status: 204 });
  }

  const limited = await checkRateLimit(req, standardLimiter());
  if (limited) return limited;

  const origin = getSiteOrigin(req);

  // No explicit plan chosen yet → show the yearly/monthly picker first.
  // Every generic "Start free trial" CTA (nav, shop banners, FAQ) links here
  // without a plan; the homepage toggle and /choose-plan cards link with one.
  const planParam = req.nextUrl.searchParams.get('plan');
  if (planParam !== 'annual' && planParam !== 'monthly') {
    return NextResponse.redirect(`${origin}/choose-plan`, 303);
  }
  const plan = planParam;

  // Offer the buyer arrived with, from `?offer=` or the cookie set on the way
  // to sign-up (in case the query string doesn't survive the round trip):
  //   - 'map' from a Skills Map purchase; eligibility (bought within 72h) is
  //     checked against the signed-in email in createMembershipCheckout
  //   - 'bf' for EVERY yearly trial while the Black Friday window is open,
  //     not just visitors who came through /black-friday. The site-wide
  //     banner promises $79 to everyone, and homepage / plan-picker CTAs link
  //     here without ?offer=bf, so gating on the param charged them $99.
  //     createMembershipCheckout still skips it if the founder phase closed.
  const offerParam = req.nextUrl.searchParams.get('offer') || req.cookies.get(OFFER_COOKIE)?.value;
  const offer: 'bf' | 'map' | undefined =
    plan === 'annual' && isBlackFridayActive()
      ? 'bf'
      : offerParam === OWNER_OFFER.slug
        ? 'map'
        : undefined;
  // Co-op code from a flyer link (/coop/<code>), or the cookie set on the way
  // to sign-up. Only yearly checkouts use it; createMembershipCheckout checks
  // that it's a real, live co-op code before applying it.
  const coopCode =
    plan === 'annual' && !offer
      ? sanitizeCoopCode(req.nextUrl.searchParams.get('code') || req.cookies.get(COOP_CODE_COOKIE)?.value)
      : null;
  // A partner link straight to /start-trial (no page visit first) never runs
  // AttributionCookie, so take ?source= here and mirror it into the same
  // cookie, so the Kit `from-` tag survives the sign-up round trip.
  const sourceParam = sanitizeSource(req.nextUrl.searchParams.get('source') || '');
  const withOffer = (res: NextResponse) => {
    if (sourceParam) {
      res.cookies.set(SOURCE_COOKIE, sourceParam, {
        maxAge: 30 * 24 * 60 * 60,
        path: '/',
        sameSite: 'lax',
        secure: origin.startsWith('https'),
      });
    }
    if (coopCode) {
      res.cookies.set(COOP_CODE_COOKIE, coopCode, {
        maxAge: 30 * 24 * 60 * 60,
        path: '/',
        sameSite: 'lax',
        httpOnly: true,
        secure: origin.startsWith('https'),
      });
    }
    if (offer) {
      res.cookies.set(OFFER_COOKIE, offer, {
        expires:
          offer === 'bf'
            ? new Date(BLACK_FRIDAY_OFFER.endsAt.getTime() + 3 * 60 * 60 * 1000)
            : new Date(Date.now() + OWNER_OFFER_HOURS * 60 * 60 * 1000),
        path: '/',
        sameSite: 'lax',
        httpOnly: true,
        secure: origin.startsWith('https'),
      });
    }
    return res;
  };

  let clerkId: string | null = null;
  let clerkEmail: string | undefined;
  let clerkConfigured = false;
  try {
    const a = await auth();
    clerkId = a.userId;
    clerkConfigured = true;
    if (clerkId) {
      const u = await currentUser();
      clerkEmail = u?.emailAddresses?.[0]?.emailAddress?.toLowerCase();
    }
  } catch {
    /* Clerk not configured */
  }

  // No account yet → the email step (/get-started): one field, no password
  // or verification code. The account is created from that email and Stripe
  // opens straight after (POST below). Replaced the full Clerk sign-up in
  // Dec 2026: strangers from Facebook/Instagram ads had to leave the app to
  // find a verification code before they ever saw the card page.
  if (clerkConfigured && !clerkId) {
    return withOffer(NextResponse.redirect(`${origin}/get-started?${trialQuery(plan, offer, coopCode)}`, 303));
  }

  return withOffer(
    await redirectToCheckout(req, origin, { clerkId, email: clerkEmail, plan, offer, coopCode }),
  );
}

/** Query string that carries the plan, offer and co-op code between steps. */
function trialQuery(plan: string, offer?: string | null, coopCode?: string | null): string {
  return `plan=${plan}${offer ? `&offer=${offer}` : ''}${coopCode ? `&code=${coopCode}` : ''}`;
}

/**
 * Create the Stripe Checkout session and redirect to it, with Kit attribution
 * and the Meta InitiateCheckout event. Shared by the signed-in GET and the
 * email-step POST.
 */
async function redirectToCheckout(
  req: NextRequest,
  origin: string,
  opts: {
    clerkId: string | null;
    email: string | undefined;
    plan: 'annual' | 'monthly';
    offer: 'bf' | 'map' | undefined;
    coopCode: string | null;
    emailStep?: boolean;
  },
): Promise<NextResponse> {
  const { clerkId, plan, offer, coopCode } = opts;
  const clerkEmail = opts.email;
  try {
    const result = await createMembershipCheckout({
      clerkId,
      email: clerkEmail,
      origin,
      plan,
      offer,
      coopCode,
      emailStep: opts.emailStep,
      meta: userDataFromRequest(req),
    });
    if (result.ok) {
      // Kit attribution. The only other Kit write in this funnel is the Clerk
      // webhook's `account-created`, which can't see where the visitor came
      // from, so trial starters who abandoned at Stripe sat in Kit with no
      // `from-` tag. The source cookie is set site-wide by AttributionCookie.
      if (clerkEmail) {
        const source =
          sanitizeSource(req.nextUrl.searchParams.get('source') || '') ||
          sanitizeSource(decodeURIComponent(req.cookies.get(SOURCE_COOKIE)?.value || '')) ||
          'organic';
        const email = clerkEmail;
        after(() =>
          applyAndRemoveTags(email, {
            add: [`from-${source}`, ...(offer ? [`offer:${offer}`] : []), ...(result.coopCode ? ['offer:coop'] : [])],
          }).catch((err) => console.error('[start-trial] kit tag failed:', err)),
        );
      }

      // Meta Conversions API: someone is heading into Stripe Checkout. Far
      // more frequent than StartTrial, so a new trial campaign has signal to
      // learn from in its first days. Server-only (this is a redirect, no
      // page for the browser pixel), so no dedupe pair is needed.
      const value =
        plan === 'monthly' ? MONTHLY_PRICE_USD : offer === 'bf' ? BLACK_FRIDAY_PRICE_USD : FOUNDER_PRICE_USD;
      after(() =>
        sendMetaEvent({
          eventName: 'InitiateCheckout',
          eventId: crypto.randomUUID(),
          sourceUrl: req.headers.get('referer'),
          userData: { email: clerkEmail, ...userDataFromRequest(req) },
          customData: {
            value,
            currency: 'USD',
            content_name: `membership-${plan}`,
            ...(offer && { offer }),
          },
        }),
      );
      return NextResponse.redirect(result.url, 303);
    }
    if (result.reason === 'already_member') {
      // Active member or trial member: nothing to buy, open the library.
      return NextResponse.redirect(`${origin}/account`, 303);
    }
  } catch (err) {
    console.error('[start-trial]', err);
  }

  // Anything unexpected: fall back to the membership page, whose
  // CheckoutButton flow shows inline errors.
  return NextResponse.redirect(`${origin}/#membership`, 303);
}

/** Marker on Clerk accounts created by the email step (privateMetadata). */
const EMAIL_STEP_MARKER = 'email-step';

/**
 * POST /start-trial: the email step's form (/get-started). One field, no
 * password, no verification code:
 *   - new email          → create the Clerk account from it, open Stripe with
 *                          the email filled in (Stripe won't let it change)
 *   - came back after    → reuse the account this step made last time
 *     leaving Stripe       (marked, never signed in), open Stripe again
 *   - anyone else on file → /sign-in, then back here as a signed-in GET
 * One trial per person still holds: createMembershipCheckout checks the
 * account's subscription history before adding the free days, same as before.
 * The account is signed in on /checkout/success (one-time link) and by the
 * welcome email's sign-in link.
 */
export async function POST(req: NextRequest) {
  const limited = await checkRateLimit(req, strictLimiter());
  if (limited) return limited;

  const origin = getSiteOrigin(req);
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.redirect(`${origin}/get-started?plan=annual`, 303);
  }

  const plan: 'annual' | 'monthly' = form.get('plan') === 'monthly' ? 'monthly' : 'annual';
  // Same offer rules as the GET above (the GET already set the cookies).
  const offerParam = String(form.get('offer') || '') || req.cookies.get(OFFER_COOKIE)?.value;
  const offer: 'bf' | 'map' | undefined =
    plan === 'annual' && isBlackFridayActive()
      ? 'bf'
      : offerParam === OWNER_OFFER.slug
        ? 'map'
        : undefined;
  const coopCode =
    plan === 'annual' && !offer
      ? sanitizeCoopCode(String(form.get('code') || '') || req.cookies.get(COOP_CODE_COOKIE)?.value)
      : null;
  const query = trialQuery(plan, offer, coopCode);
  const backWithError = (error: string) =>
    NextResponse.redirect(`${origin}/get-started?${query}&error=${error}`, 303);

  // Honeypot: real people never see or fill this field.
  if (String(form.get('website') || '').trim()) {
    return NextResponse.redirect(`${origin}/`, 303);
  }

  const email = String(form.get('email') || '').trim().toLowerCase();
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return backWithError('email');
  }

  const clerk = getClerk();
  if (!clerk) return backWithError('unavailable');

  let clerkId: string;
  try {
    const existing = await clerk.users.getUserList({ emailAddress: [email], limit: 1 });
    const u = existing.data[0];
    if (u) {
      const madeHere = (u.privateMetadata as { createdBy?: string } | undefined)?.createdBy === EMAIL_STEP_MARKER;
      if (!madeHere || u.lastSignInAt) {
        // A real account: they sign in like any member, then land back here.
        const back = `/start-trial?${query}`;
        return NextResponse.redirect(
          `${origin}/sign-in?redirect_url=${encodeURIComponent(back)}`,
          303,
        );
      }
      clerkId = u.id;
    } else {
      const created = await clerk.users.createUser({
        emailAddress: [email],
        skipPasswordChecks: true,
        skipPasswordRequirement: true,
        privateMetadata: { createdBy: EMAIL_STEP_MARKER },
      });
      clerkId = created.id;
    }
  } catch (err) {
    // Clerk rejects some addresses (disposable domains, typos it can detect).
    console.error('[start-trial] email step account failed:', err);
    return backWithError('email');
  }

  return redirectToCheckout(req, origin, {
    clerkId,
    email,
    plan,
    offer,
    coopCode,
    emailStep: true,
  });
}
