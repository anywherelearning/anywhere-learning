'use client';

/** Shown instead of a guide when a free trial has opened its daily number of
 *  different guides (lib/membership TRIAL_DAILY_GUIDE_CAP). */

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { TRIAL_DAILY_GUIDE_CAP } from '@/lib/membership';

export default function TrialDayLimit({ resetsAt }: { resetsAt: Date | null }) {
  // Set after mount so the time is in the family's own time zone, not the server's.
  const [when, setWhen] = useState<string | null>(null);
  useEffect(() => {
    if (resetsAt) setWhen(new Date(resetsAt).toLocaleString('en-US', { weekday: 'long', hour: 'numeric', minute: '2-digit' }));
  }, [resetsAt]);
  return (
    <main className="grid place-items-center px-5 py-16" style={{ minHeight: '80vh', background: 'linear-gradient(180deg,var(--am-bg1),var(--am-bg2))' }}>
      <div className="w-full max-w-[460px] rounded-[20px] bg-[#fffdf8] p-7 sm:p-9 text-center shadow-[0_22px_44px_-26px_rgba(58,44,23,0.5)]">
        <h1 className="m-0 text-[27px] leading-[1.12] text-ink" style={{ fontFamily: 'var(--font-plate),sans-serif', fontWeight: 800, letterSpacing: '-0.02em' }}>
          That&apos;s plenty to choose from today.
        </h1>
        <p className="mt-3 mb-0 font-body text-[15px] leading-[1.6] text-gray-600">
          A free trial opens up to {TRIAL_DAILY_GUIDE_CAP}{' '}different guides a day, and you&apos;ve reached it.
          Every guide you already opened today still works{when ? <>, and new ones open again <strong className="text-ink">{when}</strong></> : null}.
        </p>
        <Link href="/account/home" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-forest px-5 py-3 font-body text-[15px] font-semibold text-cream no-underline hover:bg-forest-dark transition-colors">
          Back to your trail <span aria-hidden="true">&rarr;</span>
        </Link>
        <p className="mt-4 mb-0 font-body text-[13.5px] text-gray-500">
          Members have no daily limit. You can <Link href="/account/settings" className="font-semibold text-forest-dark underline underline-offset-2">start your membership early</Link> anytime.
        </p>
      </div>
    </main>
  );
}
