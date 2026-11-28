'use client';

import { useState } from 'react';
import Link from 'next/link';
import { EXIT_REASONS, type ExitReasonKey } from '@/lib/exit-reasons';

export interface CancelSubject {
  isTrial: boolean;
  plan: 'annual' | 'monthly';
  /** "December 4, 2026": trial end or the end of the paid period. */
  endsOn: string;
  yearlyPrice: number;
  monthlyPrice: number;
  /** cancel_at_period_end is already on. */
  alreadyEnding: boolean;
  /** A switch-to-monthly schedule is already attached. */
  switchingToMonthly: boolean;
}

type Step = 'reason' | 'monthly' | 'confirm' | 'canceled' | 'switched';

const card: React.CSSProperties = {
  background: 'var(--am-paper)',
  border: '1px solid rgba(58,44,23,0.12)',
  boxShadow: '0 16px 40px -24px rgba(45,55,40,0.45)',
};
const titleFont: React.CSSProperties = { fontFamily: 'var(--font-plate),sans-serif', fontWeight: 800, color: 'var(--am-ink)' };

const primaryBtn =
  'inline-flex items-center justify-center gap-2 bg-forest text-cream font-body font-semibold text-[14.5px] py-3 px-5 rounded-[10px] border-0 cursor-pointer hover:bg-forest-dark transition-colors disabled:opacity-70 disabled:cursor-not-allowed';
const secondaryBtn =
  'inline-flex items-center justify-center gap-2 border-[1.5px] border-forest text-forest-dark font-body font-semibold text-[14.5px] py-3 px-5 rounded-[10px] bg-transparent cursor-pointer hover:bg-[#E6EBDF] transition-colors disabled:opacity-60 disabled:cursor-not-allowed';
const quietLink =
  'font-body text-[14px] text-gray-500 underline decoration-gray-300 underline-offset-2 hover:text-forest-dark';

export default function CancelFlow({ subject }: { subject: CancelSubject }) {
  const [step, setStep] = useState<Step>('reason');
  const [reason, setReason] = useState<ExitReasonKey | null>(null);
  const [working, setWorking] = useState<null | 'cancel' | 'monthly'>(null);
  const [error, setError] = useState<string | null>(null);

  const what = subject.isTrial ? 'trial' : 'membership';
  const canSwitchToMonthly = subject.plan === 'annual' && !subject.switchingToMonthly;

  if (subject.alreadyEnding && step === 'reason') {
    return (
      <section className="rounded-[20px] p-6 md:p-8" style={card}>
        <h2 className="m-0 text-[22px] leading-tight" style={titleFont}>
          Your {what} is already set to end
        </h2>
        <p className="mt-3 mb-0 font-body text-[15.5px] leading-[1.6] text-gray-700">
          {subject.isTrial
            ? `It ends on ${subject.endsOn} and you won't be charged. You can keep reading every guide until then.`
            : `You have full access until ${subject.endsOn}, and you won't be charged again.`}
        </p>
        <p className="mt-5 mb-0">
          <Link href="/account/settings#membership" className={quietLink}>
            Back to your account
          </Link>
        </p>
      </section>
    );
  }

  function pick(key: ExitReasonKey) {
    setReason(key);
    setError(null);
    setStep(key === 'price' && canSwitchToMonthly ? 'monthly' : 'confirm');
  }

  async function submit(action: 'cancel' | 'monthly') {
    if (!reason) return;
    setError(null);
    setWorking(action);
    try {
      const res = await fetch('/api/membership/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason, action }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (res.ok && data.ok) {
        setStep(action === 'monthly' ? 'switched' : 'canceled');
      } else {
        setError(data.error || 'Something went wrong. Please try again.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setWorking(null);
    }
  }

  return (
    <section className="rounded-[20px] p-6 md:p-8" style={card} aria-live="polite">
      {error && (
        <p role="alert" className="mt-0 mb-5 text-[13.5px] text-[#7A3D24] bg-[#F7EBE2] border border-[#E8D4C2] rounded-[10px] px-3 py-2">
          {error}
        </p>
      )}

      {step === 'reason' && (
        <>
          <h2 className="m-0 text-[22px] leading-tight" style={titleFont}>
            Can I ask what&apos;s not working?
          </h2>
          <p className="mt-2 mb-0 font-body text-[15px] leading-[1.6] text-gray-600">
            Just tap the closest one. Your answer helps me decide what to work on next.
          </p>
          <ul className="list-none p-0 m-0 mt-5 grid gap-2.5">
            {EXIT_REASONS.map((r) => (
              <li key={r.key}>
                <button
                  type="button"
                  onClick={() => pick(r.key)}
                  className="w-full text-left font-body text-[15px] text-[#2f3a2e] bg-[#FBF8F1] border border-[#D8D4C5] rounded-[12px] px-4 py-3.5 cursor-pointer hover:border-forest hover:bg-[#EEF1E8] transition-colors"
                >
                  {r.label}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-6 mb-0">
            <Link href="/account/settings#membership" className={quietLink}>
              Never mind, keep my {what}
            </Link>
          </p>
        </>
      )}

      {step === 'monthly' && (
        <>
          <h2 className="m-0 text-[22px] leading-tight" style={titleFont}>
            Would monthly be easier?
          </h2>
          <p className="mt-3 mb-0 font-body text-[15.5px] leading-[1.6] text-gray-700">
            {subject.isTrial ? (
              <>
                Instead of canceling, you can switch to the{' '}
                <strong className="text-forest-dark">${subject.monthlyPrice} a month</strong>
                {` plan. Your trial carries on as normal, and on ${subject.endsOn} you'd pay $${subject.monthlyPrice} instead of the full year. After that, you can stop any month you like.`}
              </>
            ) : (
              <>
                Instead of canceling, you can switch to{' '}
                <strong className="text-forest-dark">${subject.monthlyPrice} a month</strong>
                {` when your year ends on ${subject.endsOn}. Nothing changes before then, and nothing is charged today. After that, you can stop any month you like.`}
              </>
            )}
          </p>
          <p className="mt-3 mb-0 font-body text-[13.5px] leading-[1.55] text-gray-500">
            {`Over a full twelve months, monthly adds up to more than the $${subject.yearlyPrice} yearly plan. It's the better fit if you'd rather pay a little at a time, or you might only need a few months.`}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" className={primaryBtn} disabled={working !== null} onClick={() => submit('monthly')}>
              {working === 'monthly' ? 'Switching…' : `Switch to $${subject.monthlyPrice} a month`}
            </button>
            <button type="button" className={secondaryBtn} disabled={working !== null} onClick={() => submit('cancel')}>
              {working === 'cancel' ? 'Canceling…' : 'No thanks, cancel'}
            </button>
          </div>
          <p className="mt-5 mb-0">
            <button type="button" onClick={() => setStep('reason')} className={`${quietLink} bg-transparent border-0 p-0 cursor-pointer`}>
              Back
            </button>
          </p>
        </>
      )}

      {step === 'confirm' && (
        <>
          <h2 className="m-0 text-[22px] leading-tight" style={titleFont}>
            Thank you for telling me
          </h2>
          <p className="mt-3 mb-0 font-body text-[15.5px] leading-[1.6] text-gray-700">
            {subject.isTrial
              ? `If you cancel, your trial ends on ${subject.endsOn} and you won't be charged anything. You can keep reading every guide until then.`
              : `If you cancel, your membership won't renew. You keep full access until ${subject.endsOn}, and you won't be charged again.`}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" className={secondaryBtn} disabled={working !== null} onClick={() => submit('cancel')}>
              {working === 'cancel' ? 'Canceling…' : `Cancel my ${what}`}
            </button>
            <Link href="/account/settings#membership" className={`${primaryBtn} no-underline`}>
              Keep my {what}
            </Link>
          </div>
          <p className="mt-5 mb-0">
            <button type="button" onClick={() => setStep('reason')} className={`${quietLink} bg-transparent border-0 p-0 cursor-pointer`}>
              Back
            </button>
          </p>
        </>
      )}

      {step === 'canceled' && (
        <>
          <h2 className="m-0 text-[22px] leading-tight" style={titleFont}>
            It&apos;s done
          </h2>
          <p className="mt-3 mb-0 font-body text-[15.5px] leading-[1.6] text-gray-700">
            {subject.isTrial
              ? `Your trial ends on ${subject.endsOn} and you won't be charged. Until then, every guide is still open to you.`
              : `Your membership won't renew. Everything stays open to you until ${subject.endsOn}.`}{' '}
            A confirmation email is on its way.
          </p>
          <p className="mt-3 mb-0 font-body text-[15.5px] leading-[1.6] text-gray-700">
            {subject.isTrial ? 'Thank you for giving it a try.' : 'Thank you for being a member.'} If
            you change your mind, you can turn it back on from your account anytime before then.
          </p>
          <p className="mt-6 mb-0">
            <Link href="/account/settings#membership" className={quietLink}>
              Back to your account
            </Link>
          </p>
        </>
      )}

      {step === 'switched' && (
        <>
          <h2 className="m-0 text-[22px] leading-tight" style={titleFont}>
            You&apos;re switched to monthly
          </h2>
          <p className="mt-3 mb-0 font-body text-[15.5px] leading-[1.6] text-gray-700">
            {subject.isTrial
              ? `Your trial carries on until ${subject.endsOn}. Then your first charge is $${subject.monthlyPrice}, and it's $${subject.monthlyPrice} a month after that. You can stop any month from your account.`
              : `Nothing changes until ${subject.endsOn}. From then on it's $${subject.monthlyPrice} a month, and you can stop any month from your account.`}
          </p>
          <p className="mt-3 mb-0 font-body text-[15.5px] leading-[1.6] text-gray-700">
            I&apos;m really glad you&apos;re staying.
          </p>
          <p className="mt-6 mb-0">
            <Link href="/account" className={quietLink}>
              Back to your map
            </Link>
          </p>
        </>
      )}
    </section>
  );
}
