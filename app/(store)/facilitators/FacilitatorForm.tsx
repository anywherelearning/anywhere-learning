'use client';

import { useState } from 'react';
import { Tape, PAPER_SHADOW } from '@/components/shared/Paper';

/** Free-account request for home education staff. Posts to /api/facilitators. */
export default function FacilitatorForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');

  const input =
    'w-full rounded-xl border border-[#D8D4C5] bg-white px-4 py-3 text-[16px] text-gray-900 outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/20';
  const label = 'mb-1.5 block text-[14px] font-semibold text-forest-dark';

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setState('sending');
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch('/api/facilitators', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Something went wrong. Please try again.');
      setState('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      setState('idle');
    }
  }

  if (state === 'done') {
    return (
      <div className={`relative bg-[#FFFDF8] px-7 pb-8 pt-10 text-center ${PAPER_SHADOW}`}>
        <Tape className="left-1/2 -translate-x-1/2 -rotate-2" />
        <p className="font-display text-[26px] leading-tight text-gray-900">Thank you!</p>
        <p className="mt-2 text-[16px] leading-relaxed text-gray-600">
          Amelie will set up your account and you&apos;ll get an email with a sign-in link, usually within a day.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className={`relative bg-[#FFFDF8] px-6 pb-8 pt-10 sm:px-9 ${PAPER_SHADOW}`}>
      <Tape className="left-1/2 -translate-x-1/2 -rotate-2" />
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {error && (
        <p role="alert" className="mb-5 rounded-xl bg-[#F6E3DC] px-4 py-3 text-[15px] text-[#7A3D24]">
          {error}
        </p>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="f-name">Your name</label>
          <input id="f-name" name="name" required maxLength={100} className={input} autoComplete="name" />
        </div>
        <div>
          <label className={label} htmlFor="f-email">Work email</label>
          <input id="f-email" name="email" type="email" required maxLength={200} className={input} autoComplete="email" />
        </div>
        <div>
          <label className={label} htmlFor="f-program">Program or school</label>
          <input id="f-program" name="program" required maxLength={150} className={input} placeholder="e.g. By Design, WISDOM" />
        </div>
        <div>
          <label className={label} htmlFor="f-role">Your role</label>
          <select id="f-role" name="role" className={input} defaultValue="facilitator">
            <option value="facilitator">Facilitator</option>
            <option value="coordinator">Coordinator or principal</option>
            <option value="other">Other home education staff</option>
          </select>
        </div>
      </div>
      <div className="mt-5">
        <label className={label} htmlFor="f-note">Anything you&apos;d like us to know (optional)</label>
        <textarea id="f-note" name="note" rows={3} maxLength={1000} className={input} />
      </div>
      <button
        type="submit"
        disabled={state === 'sending'}
        className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-forest px-8 py-4 text-[17px] font-semibold text-cream shadow-[0_12px_28px_-8px_rgba(88,129,87,0.45)] transition-all hover:bg-forest-dark disabled:opacity-60 sm:w-auto"
      >
        {state === 'sending' ? 'Sending…' : 'Request my free account'}
      </button>
    </form>
  );
}
