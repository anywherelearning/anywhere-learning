import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { FOUNDER_PRICE_USD, MONTHLY_PLAN_PRICE_MONTH, TRIAL_DAYS } from '@/lib/membership';
import { HOLIDAY_PASS, isHolidayPassCode } from '@/lib/holiday-pass';
import { getMembership } from '@/lib/membership-runtime';

/**
 * /get-started: step 1 of the free trial for visitors who aren't signed in.
 * One field (email), no password, no verification code. The form posts to
 * /start-trial, which makes the account from the email and opens Stripe.
 *
 * Why (Dec 2026): the old step 1 was a full Clerk sign-up. Ad visitors inside
 * the Facebook/Instagram app had to leave it to find a verification code
 * before they ever saw the card page. Every "Start free trial" link still
 * goes to /start-trial; signed-out visitors are sent here from there.
 *
 * A plain HTML form on purpose: no client JavaScript to load or fail inside
 * an in-app browser.
 */

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Start your free trial | Anywhere Learning' },
  description: `Start your ${TRIAL_DAYS}-day free trial of Anywhere Learning. $0 today.`,
  robots: { index: false, follow: false },
};

const ERRORS: Record<string, string> = {
  email: "That email doesn't look quite right. Could you check it and try again?",
  unavailable: 'Something went wrong on our side. Please try again in a minute.',
};

function clean(v: string | undefined, max = 40): string {
  return (v || '').replace(/[^a-z0-9-]/gi, '').slice(0, max);
}

export default async function GetStartedPage({
  searchParams,
}: {
  searchParams?: Promise<{ plan?: string; offer?: string; code?: string; error?: string }>;
}) {
  const sp = (await searchParams) || {};
  const plan = sp.plan === 'monthly' ? 'monthly' : 'annual';
  const offer = clean(sp.offer);
  const code = clean(sp.code);
  const query = `plan=${plan}${offer ? `&offer=${offer}` : ''}${code ? `&code=${code}` : ''}`;

  // Already signed in: nothing to ask, carry on to Stripe.
  try {
    const { auth } = await import('@clerk/nextjs/server');
    const { userId } = await auth();
    if (userId) redirect(`/start-trial?${query}`);
  } catch (err) {
    // redirect() works by throwing; let it through.
    if (err && typeof err === 'object' && 'digest' in err) throw err;
    /* Clerk not configured */
  }

  // The holiday pass carries a longer trial than the usual one.
  const holidayPass = plan === 'annual' && !offer && isHolidayPassCode(code);
  const trialDays = holidayPass ? HOLIDAY_PASS.trialDays : TRIAL_DAYS;

  const m = await getMembership();
  const priceLine =
    plan === 'monthly'
      ? MONTHLY_PLAN_PRICE_MONTH
      : holidayPass
        ? `$${HOLIDAY_PASS.priceUsd} for the first year and $${FOUNDER_PRICE_USD}/year after that, your founder rate, locked in for life`
        : offer || code
          ? 'your offer price for the first year'
          : `${m.priceYear}${m.isFounderPhase ? ', your founder rate, locked in for life' : ''}`;
  const error = sp.error ? ERRORS[sp.error] || ERRORS.unavailable : null;
  const signInHref = `/sign-in?redirect_url=${encodeURIComponent(`/start-trial?${query}`)}`;

  return (
    <main className="min-h-[calc(100vh-200px)] bg-[#F2EFE4] py-12 md:py-16">
      <div className="mx-auto max-w-[1100px] px-6">
        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-10 lg:gap-16 items-center">
          {/* Left: what happens next */}
          <div className="max-lg:text-center max-lg:order-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-forest-dark inline-flex items-center gap-2.5">
              <span className="w-[22px] h-px bg-forest inline-block" />
              {holidayPass ? 'Your holiday pass' : 'Start your free trial'} · Step 1 of 2
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.8rem,3.6vw,2.5rem)] leading-[1.08] tracking-tight text-balance">
              Two quick steps, and the library is{' '}
              <em className="not-italic italic text-forest">yours to explore.</em>
            </h2>
            <p className="mt-4 max-w-[440px] max-lg:mx-auto font-body text-[16.5px] leading-[1.6] text-gray-600">
              {`Your email is all we need here. On the next step you add a card to start your ${trialDays}-day free trial: $0 today, then ${priceLine}. We email you 3 days before your trial ends, and you can cancel anytime from your account.`}
            </p>
            <ul className="mt-7 max-w-[420px] max-lg:mx-auto flex flex-col gap-2.5 text-left max-lg:text-center">
              {[
                'Step 1: your email (you are here)',
                'Step 2: add your card, $0 charged today',
                `Then your library opens, 120+ activities, yours for ${trialDays} days`,
              ].map((item) => (
                <li key={item} className="flex max-lg:justify-center items-start gap-2.5 text-[14.5px] text-gray-600">
                  <span className="flex-none mt-0.5 w-4 h-4 rounded-full bg-[#E6EBDF] text-forest-dark grid place-items-center text-[10px] font-bold" aria-hidden="true">
                    ✓
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: the one field */}
          <div className="max-lg:order-1">
            <div className="mx-auto lg:ml-auto w-full max-w-[440px] rounded-2xl bg-[#FFFDF8] p-7 md:p-8 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_18px_40px_-22px_rgba(58,90,64,0.35)]">
              <h1 className="font-display text-[clamp(1.9rem,4.4vw,2.4rem)] leading-[1.08] tracking-tight text-balance">
                Where should we send{' '}
                <em className="not-italic italic text-forest">your library?</em>
              </h1>
              <p className="mt-2.5 text-[15px] leading-[1.55] text-gray-600">
                No password to make up. Your email is how you sign in.
              </p>

              {error && (
                <p role="alert" className="mt-5 rounded-xl border border-[#c4836a]/40 bg-[#c4836a]/10 px-4 py-3 text-[14.5px] text-[#8a4a33]">
                  {error}
                </p>
              )}

              <form method="post" action="/start-trial" className="mt-6">
                <input type="hidden" name="plan" value={plan} />
                {offer && <input type="hidden" name="offer" value={offer} />}
                {code && <input type="hidden" name="code" value={code} />}
                {/* Honeypot: hidden from people, bots fill it in. */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                  <label>
                    Website
                    <input type="text" name="website" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>
                <label htmlFor="trial-email" className="block text-[13.5px] font-semibold text-forest-dark">
                  Your email
                </label>
                <input
                  id="trial-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  maxLength={254}
                  placeholder="you@example.com"
                  className="mt-2 block w-full rounded-xl border border-[#C9C5B7] bg-white px-4 py-3.5 text-[17px] text-ink outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/25"
                />
                <button
                  type="submit"
                  className="mt-4 inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-forest px-6 py-4 text-[17px] font-semibold text-cream shadow-[0_12px_26px_-14px_rgba(58,90,64,0.55)] transition-all duration-200 hover:bg-forest-dark active:scale-[0.98]"
                >
                  Continue to free trial
                  <span aria-hidden="true">&rarr;</span>
                </button>
                <p className="mt-3 text-center text-[13px] text-gray-500">
                  {holidayPass ? `${trialDays} days free, $0 today.` : "$0 today."} We use your email for your account and trial reminders.
                </p>
              </form>

              <p className="mt-6 border-t border-dashed border-[#C9C5B7] pt-4 text-center text-[13.5px] text-gray-500">
                Already have an account?{' '}
                <Link
                  href={signInHref}
                  className="text-forest-dark font-semibold border-b border-forest/25 hover:text-forest hover:border-forest transition-colors"
                >
                  Sign in
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
