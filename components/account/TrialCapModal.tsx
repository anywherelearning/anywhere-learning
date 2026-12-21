'use client';

/**
 * Upgrade-to-download modal. Trial members are view-only; when they try to
 * download, this explains that downloads come with membership and offers a
 * one-tap "start my membership now" that ends the trial early (charges the
 * card already on file) so downloads unlock immediately.
 *
 * Honest billing: the button copy states the exact charge before they tap.
 */

import { useEffect, useState } from 'react';
import HeroScene from '@/components/account/HeroScene';
import { DOWNLOAD_CAP_PER_WINDOW, MONTHLY_DOWNLOAD_CAP_PER_WINDOW } from '@/lib/membership';

const CARD = 'w-full max-w-[440px] rounded-[22px] overflow-hidden text-center shadow-[0_40px_90px_-30px_rgba(20,14,6,0.7)]';
const PLATE: React.CSSProperties = { fontFamily: 'var(--font-plate),sans-serif', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--am-ink)' };

/** Sky + hills band across the top of the card, with a round badge on it. */
function Band({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative overflow-hidden h-[96px]" style={{ background: 'linear-gradient(180deg,var(--am-sky1),var(--am-sky2))' }}>
      <HeroScene tone="light" hillHeight={60} />
      <span className="absolute left-1/2 bottom-[-2px] -translate-x-1/2 inline-grid place-items-center w-14 h-14 rounded-full border-4 border-[var(--am-paper)] shadow-[0_10px_20px_-10px_rgba(50,40,20,0.5)]" style={{ background: '#588157', color: '#fff' }}>{children}</span>
    </div>
  );
}

interface Props {
  open: boolean;
  onClose: () => void;
  /** ISO date the trial converts on its own. Optional; phrasing adapts. */
  trialEndsAt?: string | null;
  /** Price label, e.g. "$99/year". */
  priceLabel?: string;
  /** Whether this member locked the founder rate (for the locked-in line). */
  isFounder?: boolean;
}

export default function TrialCapModal({
  open,
  onClose,
  trialEndsAt,
  priceLabel = '$99/year',
  isFounder = true,
}: Props) {
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !working && !done) onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose, working, done]);

  if (!open) return null;

  const endLabel = trialEndsAt
    ? new Date(trialEndsAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })
    : null;
  // "$99/year" or "$79 for your first year, then $99/year": the first amount is today's charge.
  const priceNumber = priceLabel.split(/[/ ]/)[0];
  // The label already encodes the plan ("$99/year" vs "$15/month"), so the
  // billing-cadence fine print can key off it without extra plumbing.
  const isMonthlyPlan = priceLabel.includes('/month');

  async function handleSubscribe() {
    setError(null);
    setWorking(true);
    try {
      const res = await fetch('/api/checkout/upgrade-trial', { method: 'POST' });
      const data = (await res.json()) as { ok?: boolean; error?: string; message?: string };
      if (res.ok && data.ok) {
        // Show the congrats step; the "Start downloading" button reloads
        // /account so the tier resolves to member and downloads unlock.
        setDone(true);
        setWorking(false);
        return;
      }
      setError(data.message || 'Could not start your membership. Please try again.');
      setWorking(false);
    } catch {
      setError('Network error. Please check your connection and try again.');
      setWorking(false);
    }
  }

  // ── Step 2: congrats / membership confirmed ──
  if (done) {
    return (
      <div
        className="fixed inset-0 z-[80] grid place-items-center p-5 bg-[rgba(30,24,16,0.55)] backdrop-blur-[3px]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="trial-done-title"
      >
        <div className={CARD} style={{ background: 'var(--am-paper)' }}>
          <Band>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </Band>
          <div className="px-7 pt-5 pb-7">
          <h2 id="trial-done-title" className="m-0 text-[26px] leading-[1.1]" style={PLATE}>
            You&apos;re in. <span style={{ color: '#588157' }}>Welcome.</span>
          </h2>
          <p className="mt-3 font-body text-[14.5px] leading-[1.6] text-gray-600">
            {isMonthlyPlan
              ? `Your membership is active. You can save ${MONTHLY_DOWNLOAD_CAP_PER_WINDOW} guides a month as PDFs, and read every guide in your browser anytime. Thank you for being one of the early ones, it means the world.`
              : 'Your membership is active and every guide is yours to download now. Thank you for being one of the early ones, it means the world.'}
          </p>
          <button
            type="button"
            onClick={() => window.location.assign('/account?upgraded=1')}
            className="mt-6 w-full bg-forest text-cream font-body font-semibold text-[14.5px] py-3 rounded-xl border-0 cursor-pointer hover:bg-forest-dark transition-colors"
          >
            Start downloading
          </button>
          <p className="mt-3.5 mb-0 font-body text-[12px] text-gray-400">
            xo, Amelie · A receipt is on its way to your inbox.
          </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[80] grid place-items-center p-5 bg-[rgba(30,24,16,0.55)] backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="trial-upgrade-title"
      onClick={() => !working && onClose()}
    >
      <div
        className={CARD}
        style={{ background: 'var(--am-paper)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <Band>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3v12" />
            <path d="M7 10l5 5 5-5" />
            <path d="M5 21h14" />
          </svg>
        </Band>
        <div className="px-7 pt-5 pb-7">
        <h2
          id="trial-upgrade-title"
          className="m-0 text-[26px] leading-[1.1]"
          style={PLATE}
        >
          Downloads come with <span style={{ color: '#588157' }}>membership.</span>
        </h2>
        <p className="mt-3 font-body text-[14.5px] leading-[1.6] text-gray-600">
          During your free trial you can open and read every guide in your browser, as
          much as you like. To save guides as PDFs, start your membership, it&apos;s the
          same {priceLabel}{isFounder ? ' founder rate' : ''} that begins
          {endLabel ? ` on ${endLabel}` : ' when your trial ends'} anyway.
          {isMonthlyPlan &&
            ` The monthly plan includes ${MONTHLY_DOWNLOAD_CAP_PER_WINDOW} downloads a month (yearly includes ${DOWNLOAD_CAP_PER_WINDOW}).`}
        </p>

        {error && (
          <p role="alert" className="mt-4 text-[13px] text-[#7A3D24] bg-[#F7EBE2] border border-[#E8D4C2] rounded-[10px] px-3 py-2">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleSubscribe}
          disabled={working}
          className="mt-6 w-full bg-forest text-cream font-body font-semibold text-[14.5px] py-3 rounded-xl border-0 cursor-pointer hover:bg-forest-dark transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {working ? 'Starting your membership…' : `Start membership now · ${priceNumber} today`}
        </button>
        <button
          type="button"
          onClick={onClose}
          disabled={working}
          className="mt-2.5 w-full bg-transparent border-0 font-body text-[13.5px] text-gray-500 cursor-pointer hover:text-forest-dark transition-colors disabled:opacity-50"
        >
          Keep reading in my browser
        </button>
        <p className="mt-3.5 mb-0 font-body text-[12px] text-gray-400">
          Your card on file is charged today, then {isMonthlyPlan ? 'once a month' : 'once a year'}. Cancel anytime.{' '}
          <a
            href="/api/billing/portal"
            className="text-gray-500 underline decoration-gray-300 underline-offset-2 hover:text-forest-dark"
          >
            Use a different card
          </a>
          .
        </p>
        </div>
      </div>
    </div>
  );
}
