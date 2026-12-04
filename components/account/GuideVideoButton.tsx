'use client';

/**
 * "Watch me walk through it" for guides that have a walkthrough video
 * (lib/guide-videos.ts). Opens the video in an overlay inside the reader, so
 * the parent never leaves the guide. Renders nothing for guides without one.
 */

import { useEffect, useState } from 'react';
import { guideVideo, guideVideoEmbedUrl } from '@/lib/guide-videos';

export default function GuideVideoButton({ slug, className, style }: { slug: string; className?: string; style?: React.CSSProperties }) {
  const video = guideVideo(slug);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open]);

  if (!video) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={className}
        style={{
          display: 'flex', width: '100%', alignItems: 'center', justifyContent: 'center', gap: 8,
          padding: '12px 14px', borderRadius: 12, border: 'none', cursor: 'pointer',
          background: '#588157', color: '#fff', fontSize: 14.5, fontWeight: 700, ...style,
        }}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>
        Watch me walk through it ({video.minutes} min)
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Walkthrough video"
          onClick={() => setOpen(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(20,24,18,.78)', display: 'grid', placeItems: 'center', padding: 16 }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ width: 'min(960px, 100%)' }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 8 }}>
              <button
                type="button"
                onClick={() => setOpen(false)}
                style={{ background: 'rgba(255,255,255,.14)', color: '#fff', border: '1px solid rgba(255,255,255,.3)', borderRadius: 999, padding: '7px 14px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
              >
                Close
              </button>
            </div>
            <div style={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', borderRadius: 12, overflow: 'hidden', background: '#000', boxShadow: '0 30px 60px -20px rgba(0,0,0,.6)' }}>
              <iframe
                src={guideVideoEmbedUrl(video)}
                title="Walkthrough video"
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
