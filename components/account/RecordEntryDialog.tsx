'use client';

/**
 * One dialog for the parent's own edits to the Learning Record: the date and
 * a note on a finished guide, or a whole entry for learning outside the
 * library. LearningRecord owns the saving.
 */

import { useEffect, useState } from 'react';
import { TERRITORIES } from '@/lib/roadmap';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { NOTE_MAX, TITLE_MAX, dayOf } from '@/lib/record-entries';

export interface EntryDraft {
  /** YYYY-MM-DD */
  day: string;
  note: string;
  title: string;
  hours: number;
  areas: string[];
  kids: string[];
}

export default function RecordEntryDialog({
  mode,
  guideTitle,
  initial,
  kids,
  together,
  onSave,
  onDelete,
  onClose,
}: {
  mode: 'guide' | 'own' | 'new';
  guideTitle?: string;
  initial: EntryDraft;
  kids: { id: string; name: string }[];
  /** Siblings who logged the same guide the same day. */
  together: string[];
  /** Returns an error to show, or null when it saved. */
  onSave: (d: EntryDraft, alsoKids: string[]) => string | null;
  onDelete: () => void;
  onClose: () => void;
}) {
  const [d, setD] = useState(initial);
  const [hours, setHours] = useState(String(initial.hours));
  const [also, setAlso] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const trapRef = useFocusTrap(true);
  const set = (patch: Partial<EntryDraft>) => { setD((prev) => ({ ...prev, ...patch })); setError(null); };
  const flip = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  const names = together.map((id) => kids.find((k) => k.id === id)?.name).filter((n): n is string => !!n);
  const owned = mode !== 'guide';

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const h = Number(hours);
    if (owned && !d.title.trim()) return setError('Give it a name first.');
    if (owned && !(h > 0 && h <= 500)) return setError('Add roughly how many hours it took.');
    if (mode === 'new' && d.kids.length === 0) return setError('Pick who did it.');
    setError(onSave({ ...d, hours: h }, also ? together : []));
  }

  return (
    <div className="lr-noprint" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }} style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(30,24,16,0.55)', display: 'grid', placeItems: 'center', padding: 16 }}>
      <div ref={trapRef} role="dialog" aria-modal="true" aria-labelledby="lr-entry-title" style={{ position: 'relative', width: '100%', maxWidth: 460, maxHeight: '90vh', overflowY: 'auto', background: 'var(--am-paper)', borderRadius: 20, padding: 'clamp(20px,4vw,28px)', boxShadow: '0 40px 90px -30px rgba(20,14,6,0.7)' }}>
        <style>{`
          .lr-f{display:block;margin-top:16px;border:0;padding:0;min-width:0}
          .lr-f>span,.lr-f>legend{display:block;font-size:13.5px;font-weight:600;color:var(--am-ink);margin-bottom:6px;padding:0}
          .lr-in{width:100%;min-width:0;box-sizing:border-box;font:inherit;font-size:16px;color:#2b2a26;background:#fffdf9;border:1px solid rgba(61,92,59,.28);border-radius:10px;padding:10px 12px}
          .lr-in:focus-visible{outline:2px solid #588157;outline-offset:1px}
          .lr-pick{font:inherit;font-size:13px;font-weight:600;border-radius:999px;padding:7px 12px;cursor:pointer;border:1.5px solid rgba(61,92,59,.22);background:#fffdf9;color:#54524b}
          .lr-pick[aria-pressed=true]{background:#588157;border-color:#588157;color:#faf9f6}
        `}</style>
        <button type="button" onClick={onClose} aria-label="Close" style={{ position: 'absolute', top: 12, right: 12, width: 36, height: 36, borderRadius: '50%', border: 'none', cursor: 'pointer', background: 'rgba(58,44,23,0.06)', color: 'var(--am-ink)', fontSize: 20, lineHeight: 1 }}>×</button>
        <h2 id="lr-entry-title" style={{ fontFamily: 'var(--font-plate),sans-serif', fontWeight: 800, fontSize: 24, lineHeight: 1.1, color: 'var(--am-ink)', margin: '0 44px 0 0' }}>
          {mode === 'new' ? 'Add other learning' : mode === 'own' ? 'Edit this entry' : guideTitle}
        </h2>
        {mode === 'new' && <p style={{ fontSize: 14.5, color: 'var(--am-muted)', lineHeight: 1.5, margin: '6px 0 0' }}>A museum day, a swimming lesson, a book they loved. It goes in the record and the printed portfolio.</p>}

        <form onSubmit={submit} noValidate>
          {owned && (
            <label className="lr-f"><span>What did they do?</span>
              <input className="lr-in" value={d.title} maxLength={TITLE_MAX} onChange={(e) => set({ title: e.target.value })} placeholder="Day at the science museum" />
            </label>
          )}
          {mode === 'new' && kids.length > 1 && (
            <fieldset className="lr-f"><legend>Who did it?</legend>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {kids.map((k) => <button key={k.id} type="button" className="lr-pick" aria-pressed={d.kids.includes(k.id)} onClick={() => set({ kids: flip(d.kids, k.id) })}>{k.name}</button>)}
              </div>
            </fieldset>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: owned ? 'minmax(0,1fr) 110px' : 'minmax(0,1fr)', gap: 12 }}>
            <label className="lr-f"><span>When</span>
              <input className="lr-in" type="date" value={d.day} max={dayOf(new Date())} onChange={(e) => set({ day: e.target.value })} />
            </label>
            {owned && (
              <label className="lr-f"><span>Hours</span>
                <input className="lr-in" type="number" inputMode="decimal" min={0.25} step={0.25} value={hours} onChange={(e) => { setHours(e.target.value); setError(null); }} />
              </label>
            )}
          </div>
          {names.length > 0 && d.day !== initial.day && (
            <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14, color: 'var(--am-ink)', marginTop: 10, cursor: 'pointer' }}>
              <input type="checkbox" checked={also} onChange={(e) => setAlso(e.target.checked)} style={{ width: 17, height: 17, accentColor: '#588157' }} />
              Change it for {new Intl.ListFormat('en-US').format(names)} too
            </label>
          )}
          {owned && (
            <fieldset className="lr-f"><legend>What it built <span style={{ fontWeight: 400, color: 'var(--am-muted)' }}>(if you like)</span></legend>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {TERRITORIES.map((t) => <button key={t.slug} type="button" className="lr-pick" aria-pressed={d.areas.includes(t.slug)} onClick={() => set({ areas: flip(d.areas, t.slug) })}>{t.name}</button>)}
              </div>
            </fieldset>
          )}
          <label className="lr-f"><span>Note</span>
            <textarea className="lr-in" rows={3} value={d.note} maxLength={NOTE_MAX} onChange={(e) => set({ note: e.target.value })} placeholder="She doubled the recipe on her own." style={{ resize: 'vertical' }} />
          </label>

          {error && <p role="alert" style={{ fontSize: 14, color: '#a13c23', margin: '12px 0 0' }}>{error}</p>}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14, marginTop: 20 }}>
            <button type="submit" style={{ font: 'inherit', fontSize: 15, fontWeight: 700, color: '#faf9f6', background: '#588157', border: 'none', borderRadius: 12, padding: '12px 22px', cursor: 'pointer' }}>{mode === 'new' ? 'Add to the record' : 'Save'}</button>
            {mode === 'own' && (
              <button type="button" onClick={() => (confirming ? onDelete() : setConfirming(true))} style={{ font: 'inherit', fontSize: 14, fontWeight: 600, color: '#a13c23', background: 'none', border: 'none', padding: '8px 0', cursor: 'pointer', marginLeft: 'auto' }}>
                {confirming ? 'Tap again to delete, with its photos' : 'Delete'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
