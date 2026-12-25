'use client';

/**
 * What comes after "We did it!": save a photo of the work, and see the next
 * stop on the trail. Used by the guide reader and by the Home trail's pop-up.
 */

import { useState } from 'react';
import Link from 'next/link';
import { addWorkPhoto } from '@/lib/work-photos';
import { minsLabel } from '@/lib/activity-visuals';
import type { StopActivity } from '@/lib/next-stop';

const MESSAGE = {
  saved: 'Photo saved. It’s in the Learning Record, on this device.',
  unreadable: 'That photo didn’t open. Try another one.',
  full: 'That photo didn’t save: there’s no room left for photos on this device. Remove a few in the Learning Record first.',
};

export default function AfterDone({ slug, kidIds, next, newTab = false }: {
  slug: string;
  kidIds: string[];
  next: StopActivity | null;
  newTab?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<keyof typeof MESSAGE | null>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.currentTarget.value = '';
    if (!file || busy) return;
    setBusy(true);
    setResult(await addWorkPhoto(slug, kidIds, file));
    setBusy(false);
  }

  return (
    <div className="ad">
      <style>{`
        .ad{display:grid;gap:10px;width:100%;text-align:left}
        .ad-photo{position:relative;display:flex;align-items:center;justify-content:center;gap:8px;padding:11px 14px;border-radius:12px;border:1.5px dashed rgba(61,92,59,.45);background:#fff;color:#3d5c3b;font-size:14px;font-weight:700;cursor:pointer}
        .ad-photo:hover{background:#eef2e8}
        .ad-photo:focus-within{outline:2px solid #588157;outline-offset:2px}
        .ad-photo input{position:absolute;inset:0;opacity:0;cursor:pointer;font-size:0}
        .ad-msg{margin:0;font-size:12.5px;line-height:1.45;color:#3d5c3b;text-align:center}
        .ad .ad-next{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;background:#fffdf8;border:1px solid rgba(58,44,23,.14);color:var(--am-ink);text-decoration:none;font-size:14px;font-weight:400}
        .ad .ad-next:hover{border-color:#588157}
        .ad-next img{flex:none;width:40px;aspect-ratio:4/5;object-fit:cover;object-position:top;border-radius:4px;box-shadow:0 4px 10px -6px rgba(50,40,20,.6)}
        .ad-next small{display:block;font-size:12px;color:var(--am-muted)}
        .ad-next b{display:block;font-size:14.5px;line-height:1.25;margin:1px 0}
      `}</style>
      {kidIds.length > 0 && (
        <label className="ad-photo">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
          {busy ? 'Saving…' : result === 'saved' ? 'Add another photo' : 'Save a photo of it'}
          <input type="file" accept="image/*" onChange={onFile} aria-label="Save a photo of the work" />
        </label>
      )}
      {result && <p className="ad-msg" role="status">{MESSAGE[result]}</p>}
      {next && (
        <Link
          href={`/api/download/activity/${next.slug}?view=1`}
          prefetch={false}
          {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className="ad-next"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {next.imageUrl && <img src={next.imageUrl} alt="" />}
          <span style={{ minWidth: 0, flex: 1 }}>
            <small>Next stop</small>
            <b>{next.title}</b>
            <small>{minsLabel(next.effort)}</small>
          </span>
          <span aria-hidden="true">&rarr;</span>
        </Link>
      )}
    </div>
  );
}
