import type { Metadata } from 'next';
import { Tape, Magnet, PAPER_SHADOW } from '@/components/shared/Paper';
import Link from 'next/link';
import Confetti from '@/components/checkout/Confetti';
import MembershipConversionEvent from '@/components/checkout/MembershipConversionEvent';
import SandboxTierCookie from '@/components/checkout/SandboxTierCookie';
import SessionReadyLink from '@/components/checkout/SessionReadyLink';
import {
  MEMBERSHIP_PRICE_FORMATTED,
  FOUNDER_PRICE_USD,
  TRIAL_DAYS,
  MONTHLY_PRICE_USD,
  MONTHLY_PLAN_PRICE_MONTH,
} from '@/lib/membership';
import { HOLIDAY_PASS } from '@/lib/holiday-pass';
import { getMembership } from '@/lib/membership-runtime';
import { stripe } from '@/lib/stripe';
import { getClerk } from '@/lib/member-provision';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "You're in!",
  description: 'Your purchase is confirmed. Welcome to Anywhere Learning.',
  robots: { index: false, follow: false },
};

interface PageProps {
  searchParams: Promise<{
    session_id?: string;
    token?: string;
    /** First name from the Stripe session, displayed in the greeting. */
    name?: string;
    /** Email the receipt was sent to, displayed in "In your inbox". */
    email?: string;
    /** Order number to display, e.g. AW-2026-04829 */
    order?: string;
    /** '1' when this signup started a 7-day free trial ($0 charged today). */
    trial?: string;
    /** 'monthly' when the buyer picked the $15/month plan (annual otherwise). */
    plan?: string;
    /** 'holiday' when the trial came from the holiday pass (14 days, $79 first year). */
    pass?: string;
  }>;
}

// TODO: When Stripe membership is wired up, fetch the session via
// stripe.checkout.sessions.retrieve(session_id) and pull name, email,
// tier, and a real order number from session.metadata / customer_details.
// For now, the page reads from query params + sensible defaults so the
// design is testable without a live Stripe session.
async function resolveContext(searchParams: Awaited<PageProps['searchParams']>) {
  const isTrial = searchParams.trial === '1';
  const isMonthly = searchParams.plan === 'monthly';
  const firstName = searchParams.name?.trim() || '';
  const email = searchParams.email?.trim() || '';
  const order =
    searchParams.order?.trim() ||
    `AW-${new Date().getUTCFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`;
  return { isTrial, isMonthly, firstName, email, order };
}

/**
 * One-time sign-in for buyers who came through the email step (/get-started).
 * Their account was made from their email a minute ago and they have never
 * signed in, so the "open my library" button carries a short-lived Clerk
 * sign-in ticket. Only for a completed email-step checkout from the last 3
 * hours, on an account this flow created and that has never been signed into:
 * an old or shared success link can't be used to get into an account.
 * Returns null in every other case (the normal button is used).
 */
async function emailStepSignInHref(sessionId: string | undefined, destination: string): Promise<string | null> {
  if (!sessionId || !sessionId.startsWith('cs_')) return null;
  try {
    const { auth } = await import('@clerk/nextjs/server');
    const { userId } = await auth();
    if (userId) return null;
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.status !== 'complete' || session.metadata?.email_step !== '1') return null;
    if (Date.now() / 1000 - session.created > 3 * 60 * 60) return null;
    const clerkId = session.metadata?.clerk_id;
    const clerk = getClerk();
    if (!clerkId || !clerk) return null;
    const user = await clerk.users.getUser(clerkId);
    const madeByEmailStep = (user.privateMetadata as { createdBy?: string } | undefined)?.createdBy === 'email-step';
    if (!madeByEmailStep || user.lastSignInAt) return null;
    const token = await clerk.signInTokens.createSignInToken({ userId: clerkId, expiresInSeconds: 30 * 60 });
    return `/sign-in?__clerk_ticket=${token.token}&redirect_url=${encodeURIComponent(destination)}`;
  } catch (err) {
    console.error('[checkout/success] email-step sign-in link failed:', err);
    return null;
  }
}

export default async function CheckoutSuccessPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const { isTrial, isMonthly, firstName, email, order } = await resolveContext(sp);

  const holidayPass = isTrial && !isMonthly && sp.pass === 'holiday';
  const trialDays = holidayPass ? HOLIDAY_PASS.trialDays : TRIAL_DAYS;

  // The page renders moments after checkout completes, so "now + trialDays"
  // matches the Stripe trial end to the day without a session lookup.
  const trialEndLabel = new Date(Date.now() + trialDays * 24 * 60 * 60 * 1000).toLocaleDateString(
    'en-US',
    { month: 'long', day: 'numeric' },
  );

  // Live founder state so the receipt copy + Amelie's note reflect the
  // actual phase at view time, not whatever IS_FOUNDER_PHASE was when
  // this code was deployed.
  const m = await getMembership();

  // Plan-aware framing: monthly buyers are outside the founder system, so
  // every "locked in for life" line is suppressed and the price reads
  // "$15/month" instead of the annual rate.
  const founder = (m.isFounderPhase || holidayPass) && !isMonthly;
  const priceLine = isMonthly
    ? MONTHLY_PLAN_PRICE_MONTH
    : holidayPass
      ? `$${HOLIDAY_PASS.priceUsd} for the first year, then $${FOUNDER_PRICE_USD}/year`
      : m.priceYear;

  const content = {
        flourish: "You're in.",
        eyebrow: isTrial
          ? `Free trial started · ${isMonthly ? 'Member' : m.tierLabel}`
          : `Membership confirmed · ${isMonthly ? 'Member' : m.tierLabel}`,
        h1Greeting: firstName ? `You're in, ${firstName}.` : "You're in.",
        h1Suffix: 'Welcome to the family.',
        lead: isTrial
          ? `Your ${trialDays}-day free trial is live and you weren't charged a cent today. Open and read every guide in your browser, as many as you like. Your membership starts ${trialEndLabel} at ${priceLine}${founder ? ', your founder rate, locked in for life' : ''}, when downloads unlock, or subscribe sooner anytime to start saving guides.`
          : founder
            ? `Your founding member rate (${priceLine}, locked in for life) is active. Full library access is yours starting now. Below is everything you need to get started.`
            : `Your membership (${priceLine}) is active. Full library access is yours starting now. Below is everything you need to get started.`,
        ctaCard: {
          leadLine: "Don't wait for the weekend.",
          headlinePrefix: 'Start with three activities we',
          headlineEm: 'picked for you.',
          body: 'We curated a starting trio based on what tends to land best for new members. Open your library to see them.',
          ctaLabel: 'Start our adventure',
          ctaHref: '/account/welcome',
        },
        receipt: isTrial
          ? {
              product: isMonthly
                ? 'Anywhere Learning Monthly Membership'
                : 'Anywhere Learning Annual Membership',
              price: '$0.00 today',
              note: isMonthly
                ? `Free for ${trialDays} days · Then $${MONTHLY_PRICE_USD}.00/month`
                : holidayPass
                  ? `Free for ${trialDays} days · Then $${HOLIDAY_PASS.priceUsd} for the first year, $${FOUNDER_PRICE_USD}/year after that, locked in for life`
                : founder
                  ? `Free for ${trialDays} days · Then ${MEMBERSHIP_PRICE_FORMATTED}/year, locked in for life`
                  : `Free for ${trialDays} days · Then ${MEMBERSHIP_PRICE_FORMATTED}/year`,
              inboxItems: [
                'A welcome note from Amelie (within an hour)',
                `A heads-up email 3 days before your trial ends on ${trialEndLabel}`,
                'No charge and no receipt today, because nothing was billed',
              ],
            }
          : {
              product: isMonthly
                ? 'Anywhere Learning Monthly Membership'
                : 'Anywhere Learning Annual Membership',
              price: isMonthly ? `$${MONTHLY_PRICE_USD}.00` : MEMBERSHIP_PRICE_FORMATTED,
              note: isMonthly
                ? 'Monthly renewal · Cancel anytime'
                : founder
                  ? 'Founding rate · Locks in for life · Annual renewal'
                  : 'Annual renewal',
              inboxItems: [
                email ? `Payment receipt from Stripe (sent to ${email})` : 'Payment receipt from Stripe',
                'A welcome note from Amelie (within an hour)',
                isMonthly
                  ? 'A receipt from Stripe each month it renews'
                  : 'Renewal reminder 14 days before your year is up',
              ],
            },
        amelie: founder
          ? "Hi. I'm Amelie. I built this because I wanted my own two kids learning things school doesn't have time for. You signed up early enough that what I make next gets shaped by what you tell me. Write me at info@anywherelearning.co. I read all of it. Thanks for being here. xo Amelie"
          : "Hi. I'm Amelie. I built this because I wanted my own two kids learning things school doesn't have time for. Write me at info@anywherelearning.co. I read all of it. Thanks for being here. xo Amelie",
        helpLinks: [
          { label: 'Trouble accessing? Email us →', href: '/contact' },
          { label: 'Got billed wrong? Let us know →', href: '/contact' },
          { label: 'Need to cancel? See policy →', href: '/terms#refund-policy' },
        ],
      };

  const ticketHref = await emailStepSignInHref(sp.session_id?.trim(), content.ctaCard.ctaHref);
  const primaryCtaClass =
    'inline-flex items-center gap-2.5 bg-forest text-cream font-body font-semibold py-4 px-7 rounded-xl text-[16px] shadow-[0_1px_0_rgba(255,255,255,0.18)_inset,0_-1px_0_rgba(0,0,0,0.10)_inset,0_12px_26px_-14px_rgba(58,90,64,0.55)] hover:bg-forest-dark hover:-translate-y-px transition-all duration-200';

  return (
    <>
      <SandboxTierCookie />
      <MembershipConversionEvent
        isTrial={isTrial}
        priceUSD={isMonthly ? MONTHLY_PRICE_USD : m.priceUSD}
        orderId={order}
        email={email || null}
        metaEventId={sp.session_id?.trim() || null}
      />
      <Confetti />
      <main className="bg-[#F2EFE4] pb-16">
        {/* HERO */}
        <section className="pt-20 md:pt-24 pb-12 text-center">
          <div className="mx-auto max-w-[720px] px-6">
            <div
              className="inline-block font-display italic text-[#C97B5C] leading-none tracking-[-0.02em] -rotate-2 mb-3.5"
              style={{ fontSize: 'clamp(3.5rem, 9vw, 6rem)' }}
            >
              {content.flourish}
            </div>
            <div className="my-6 flex items-center justify-center gap-2.5" aria-hidden="true">
              <span className="w-[60px] h-px bg-[#C9C5B7]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#C97B5C]" />
              <span className="w-[60px] h-px bg-[#C9C5B7]" />
            </div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-forest-dark inline-flex items-center gap-2.5">
              <span className="w-[22px] h-px bg-forest inline-block" />
              {content.eyebrow}
            </p>
            <h1 className="mt-4 font-display text-[clamp(2.125rem,4.4vw,3.25rem)] leading-[1.06] tracking-[-0.018em] text-balance">
              {content.h1Greeting}{' '}
              <em className="not-italic italic text-forest">{content.h1Suffix}</em>
            </h1>
            <p className="mt-5 max-w-[600px] mx-auto text-[17px] md:text-[18px] leading-[1.6] text-gray-600 text-pretty">
              {content.lead}
            </p>
          </div>
        </section>

        {/* PRIMARY CTA, simple centered button. SessionReadyLink (not a
            plain Link) because the visitor just spent minutes on Stripe and
            their Clerk session cookie has expired; it refreshes the session
            before navigating so /account doesn't bounce them to sign-in. */}
        <section className="pt-2 pb-10 text-center">
          {ticketHref ? (
            // Email-step buyer, not signed in yet: the one-time link signs
            // them in and opens the same page.
            <a href={ticketHref} className={primaryCtaClass}>
              {content.ctaCard.ctaLabel}
              <span className="inline-grid place-items-center w-[22px] h-[22px] rounded-full bg-white/[0.18]">
                &rarr;
              </span>
            </a>
          ) : (
            <SessionReadyLink href={content.ctaCard.ctaHref} className={primaryCtaClass}>
              {content.ctaCard.ctaLabel}
              <span className="inline-grid place-items-center w-[22px] h-[22px] rounded-full bg-white/[0.18]">
                &rarr;
              </span>
            </SessionReadyLink>
          )}
        </section>

        {/* RECEIPT */}
        <section className="pt-2 pb-8">
          <div className="mx-auto max-w-[720px] px-6">
            <div className={`relative -rotate-[0.5deg] bg-[#FFFDF8] p-7 pt-10 md:p-8 md:pt-11 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 ${PAPER_SHADOW}`}>
              <Tape />
              {/* Your purchase */}
              <div>
                <h4 className="font-body font-semibold text-[11.5px] uppercase tracking-[0.18em] text-forest-dark m-0 mb-3">
                  Your purchase
                </h4>
                <div className="font-display italic text-[19px] text-ink leading-[1.2] mb-2">
                  {content.receipt.product}
                </div>
                <div
                  className="font-display text-[30px] text-ink leading-none"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {content.receipt.price}
                </div>
                <div className="mt-2 font-display italic text-[13.5px] text-[#C97B5C]">
                  {content.receipt.note}
                </div>
                <div
                  className="mt-3.5 pt-3 border-t border-dashed border-[#C9C5B7] text-[12.5px] text-gray-500"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  Order #{order}
                </div>
              </div>

              {/* In your inbox */}
              <div>
                <h4 className="font-body font-semibold text-[11.5px] uppercase tracking-[0.18em] text-forest-dark m-0 mb-3">
                  In your inbox
                </h4>
                <ul className="list-none p-0 m-0 flex flex-col gap-2.5">
                  {content.receipt.inboxItems.map((item, i) => (
                    <li
                      key={i}
                      className="flex gap-2.5 items-start text-[14.5px] text-gray-600 leading-[1.5]"
                    >
                      <span className="text-forest font-bold flex-none mt-0.5" aria-hidden="true">
                        ✓
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* AMELIE NOTE */}
        <section className="pt-2 pb-8">
          <div className="mx-auto max-w-[640px] px-6">
            <div className={`relative rotate-[0.8deg] bg-[#FBF3DC] p-7 pt-9 md:p-8 md:pt-10 grid grid-cols-[48px_1fr] gap-4 md:gap-5 items-start ${PAPER_SHADOW}`}>
              <Magnet color="#C97B5C" size={24} />
              <div
                aria-hidden="true"
                className="w-12 h-12 rounded-full bg-[#E6EBDF] border border-[#C9D3BE] grid place-items-center text-forest-dark font-display italic text-[22px] leading-none"
                style={{ paddingBottom: '3px' }}
              >
                A
              </div>
              <div>
                <div className="font-body font-semibold text-[10.5px] uppercase tracking-[0.18em] text-[#C97B5C] mb-2">
                  A note from Amelie
                </div>
                <p className="m-0 font-display italic text-[17.5px] leading-[1.55] text-ink text-pretty">
                  {content.amelie}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* HELP ROW */}
        <div className="mx-auto max-w-[720px] px-6 pt-6 flex flex-wrap justify-center items-center gap-x-5 gap-y-2 text-[13.5px]">
          {content.helpLinks.map((link, i) => (
            <span key={link.href + i} className="inline-flex items-center gap-x-5">
              <Link
                href={link.href}
                className="text-gray-600 font-body font-medium no-underline hover:text-forest-dark transition-colors"
              >
                {link.label}
              </Link>
              {i < content.helpLinks.length - 1 && (
                <span
                  aria-hidden="true"
                  className="w-[3px] h-[3px] rounded-full bg-[#C9C5B7] inline-block"
                />
              )}
            </span>
          ))}
        </div>
      </main>
    </>
  );
}
