'use client';

import { useState } from 'react';
import type { PlanActivity } from '@/lib/weekly-plan';
import {
  CONCEPTS,
  SUBJECTS,
  conceptById,
  findConcept,
  loadLearning,
  matchConcept,
  recordAsk,
  recordConcept,
  recordConceptAdd,
  type Concept,
  type LearningPick,
} from '@/lib/learning-match';
import { completionLog } from '@/lib/completions';
import { weekSlugs } from '@/lib/week';
import { minsLabel } from '@/lib/activity-visuals';

const PAGE = 3;

/**
 * The "Match what they're learning" half of the planner pop-up: pick a
 * concept, get the guides where the kid uses it for real. Lives inside
 * PlannerModal, which owns who it's for and adding to the plan.
 */
export default function LearningMatch({
  activities,
  kidIds,
  ages,
  forLabel,
  added,
  onAdd,
  onClose,
  onSeeWeek,
}: {
  activities: PlanActivity[];
  kidIds: string[];
  ages: number[];
  forLabel: string;
  added: Set<string>;
  onAdd: (a: PlanActivity) => void;
  onClose: () => void;
  onSeeWeek: () => void;
}) {
  const [concept, setConcept] = useState<Concept | null>(null);
  const [picks, setPicks] = useState<LearningPick[]>([]);
  const [page, setPage] = useState(0);
  const [text, setText] = useState('');
  const [noted, setNoted] = useState('');

  // Only offered when it's clear whose concept it is.
  const last = kidIds.length === 1 ? conceptById(loadLearning().byKid[kidIds[0]]?.concept) : null;

  function open(c: Concept) {
    const done = new Set(
      completionLog()
        .filter((l) => kidIds.includes(l.child))
        .map((l) => l.slug),
    );
    setPicks(matchConcept(c, activities, ages, { onPlan: new Set(weekSlugs()), done }));
    setPage(0);
    setConcept(c);
    setNoted('');
    setText('');
    recordConcept(c.id, kidIds);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const typed = text.trim();
    if (!typed) return;
    const c = findConcept(typed);
    if (c) return open(c);
    recordAsk(typed);
    setNoted(typed);
    setText('');
  }

  if (!concept) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <p style={{ fontSize: 13.5, color: '#54524b', lineHeight: 1.5, margin: 0 }}>
          Keep the curriculum or app you like. Pick what they&apos;re working on, and we&apos;ll show you where they can use it for real.
        </p>
        {last && (
          <button type="button" onClick={() => open(last)} style={lastBtn} className="hover:brightness-95">
            <span>
              Still working on <strong>{last.label.toLowerCase()}</strong>?
            </span>
            <span style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>See ideas →</span>
          </button>
        )}
        {SUBJECTS.map((s) => (
          <div key={s.id}>
            <h3 style={groupLabel}>{s.label}</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
              {CONCEPTS.filter((c) => c.subject === s.id).map((c) => (
                <button key={c.id} type="button" onClick={() => open(c)} style={chip} className="hover:brightness-95">
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        ))}
        <form onSubmit={submit}>
          <label htmlFor="al-concept" style={{ ...groupLabel, display: 'block' }}>
            Something else?
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              id="al-concept"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={120}
              placeholder="Like long division"
              autoComplete="off"
              style={input}
            />
            <button type="submit" disabled={!text.trim()} style={{ ...findBtn, opacity: text.trim() ? 1 : 0.5 }}>
              Find
            </button>
          </div>
          <p role="status" style={{ fontSize: 13, lineHeight: 1.5, color: '#8a5f1f', margin: noted ? '9px 0 0' : 0 }}>
            {noted &&
              `We don't have a good match for "${noted}" yet. We've made a note of it, because it helps us decide what to make next.`}
          </p>
        </form>
      </div>
    );
  }

  const shown = picks.slice(page * PAGE, page * PAGE + PAGE);
  const pages = Math.ceil(picks.length / PAGE);
  const anyAdded = added.size > 0;

  return (
    <div className="al-fade" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <button type="button" onClick={() => setConcept(null)} style={backBtn}>
        ← Pick something else
      </button>
      <p style={{ fontSize: 14, color: '#54524b', lineHeight: 1.5, margin: 0 }}>
        <strong style={{ color: '#2b2a26' }}>{concept.label}</strong>, for {forLabel}
      </p>

      {shown.length === 0 && (
        <p style={{ fontSize: 14, color: '#54524b', lineHeight: 1.55, margin: 0 }}>
          Everything we have for this is already on your plan, or made for another age.
        </p>
      )}

      {shown.map(({ activity: a, how, doneBefore }) => {
        const isAdded = added.has(a.slug);
        return (
          <article key={a.slug} style={card}>
            <div style={{ display: 'flex', gap: 13 }}>
              {a.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={a.imageUrl} alt="" style={cover} />
              )}
              <div style={{ minWidth: 0 }}>
                <h3 style={{ fontFamily: 'var(--font-plate),sans-serif', fontSize: 17, fontWeight: 800, color: 'var(--am-ink)', lineHeight: 1.2, margin: 0 }}>
                  {a.title}
                </h3>
                <p style={{ fontSize: 13.5, color: '#3d5c3b', lineHeight: 1.5, margin: '5px 0 0' }}>{how}</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 11 }}>
              <span style={{ fontSize: 12.5, color: '#6f6c63' }}>
                {minsLabel(a.effort)}
                {doneBefore && ' · Done before'}
              </span>
              <button
                type="button"
                disabled={isAdded}
                aria-label={isAdded ? `${a.title} added` : `Add ${a.title} to the plan`}
                onClick={() => {
                  onAdd(a);
                  recordConceptAdd(concept.id, a.slug);
                }}
                style={{
                  ...findBtn,
                  padding: '9px 16px',
                  background: isAdded ? 'rgba(88,129,87,0.1)' : '#588157',
                  color: isAdded ? '#2f4a2e' : '#faf9f6',
                  cursor: isAdded ? 'default' : 'pointer',
                }}
              >
                {isAdded ? 'Added ✓' : 'Add to plan'}
              </button>
            </div>
          </article>
        );
      })}

      <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
        {pages > 1 && (
          <button type="button" onClick={() => setPage((p) => (p + 1) % pages)} style={{ ...chip, borderRadius: 13, padding: '13px 16px', color: '#3d5c3b' }}>
            More ideas
          </button>
        )}
        <button type="button" onClick={anyAdded ? onSeeWeek : onClose} style={{ ...findBtn, flex: 1, padding: 13, fontSize: 15 }}>
          {anyAdded ? 'See my plan' : 'Maybe later'}
        </button>
      </div>
    </div>
  );
}

const groupLabel: React.CSSProperties = { fontSize: 14, fontWeight: 600, color: '#2b2a26', margin: '0 0 7px' };
const chip: React.CSSProperties = {
  padding: '9px 13px',
  borderRadius: 9999,
  cursor: 'pointer',
  fontSize: 13.5,
  fontWeight: 600,
  background: '#fffdf9',
  color: '#54524b',
  border: '1.5px solid rgba(61,92,59,0.16)',
};
const lastBtn: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: 12,
  textAlign: 'left',
  padding: '12px 14px',
  borderRadius: 14,
  border: 'none',
  cursor: 'pointer',
  background: 'rgba(88,129,87,0.12)',
  color: '#2f4a2e',
  fontSize: 14,
};
const input: React.CSSProperties = {
  flex: 1,
  minWidth: 0,
  padding: '11px 14px',
  borderRadius: 13,
  border: '1.5px solid rgba(61,92,59,0.3)',
  background: '#fffdf9',
  color: '#2b2a26',
  fontSize: 16, // under 16 makes iPhones zoom in on focus
};
const findBtn: React.CSSProperties = {
  padding: '11px 18px',
  borderRadius: 13,
  border: 'none',
  cursor: 'pointer',
  background: '#588157',
  color: '#faf9f6',
  fontSize: 14,
  fontWeight: 600,
};
const backBtn: React.CSSProperties = {
  alignSelf: 'flex-start',
  background: 'none',
  border: 'none',
  padding: '4px 0',
  cursor: 'pointer',
  color: '#6f6c63',
  fontSize: 13,
  fontWeight: 600,
};
const card: React.CSSProperties = {
  padding: 14,
  background: '#fffdf8',
  border: '1px solid rgba(58,44,23,0.12)',
  borderRadius: 16,
};
const cover: React.CSSProperties = {
  flexShrink: 0,
  width: 58,
  height: 72,
  objectFit: 'cover',
  objectPosition: 'top',
  borderRadius: 6,
  border: '3px solid #fff',
  boxShadow: '0 8px 16px -8px rgba(50,40,20,0.5)',
};
