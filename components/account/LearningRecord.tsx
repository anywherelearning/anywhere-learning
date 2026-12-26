'use client';

/**
 * The parent's Learning Record: an auto-built, printable homeschool portfolio
 * page. On screen it's a scrapbook (stat tiles, the 12 skill-area tiles, a card
 * per finished activity with a big work-photo slot). Printing swaps in a plain
 * document version (cover, totals, coverage bars, a dated log table), set up
 * from the "Print the portfolio" dialog. Finished activities land here on their
 * own. Parents can fix a date, add a note, or add learning from outside the
 * library (lib/record-entries). Designed to support US portfolio
 * requirements (a dated log of activities and progress per skill area) — see
 * the coverage audit + PA/NY rules. Framed as "supports your state's
 * requirements", not guaranteed compliance.
 */

import { useMemo, useState, useRef } from 'react';
import { childAge, loadProfile, DEMO_KIDS, type Child } from '@/lib/member-profile';
import { completionLog, moveCompletion } from '@/lib/completions';
import { dayOf, entryKey, isOwn, loadNotes, loadOwn, moveKey, ownSlug, saveNotes, saveOwn, timeForDay, type OwnEntry } from '@/lib/record-entries';
import RecordEntryDialog, { type EntryDraft } from '@/components/account/RecordEntryDialog';
import { productDescriptions } from '@/lib/product-descriptions';
import { getProductSkills } from '@/lib/skills';
import { type Effort } from '@/lib/activity-effort';
import HeroScene from '@/components/account/HeroScene';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { notifyLocalChanged } from '@/lib/account-sync';
import { TERRITORIES, territoriesForSlug } from '@/lib/roadmap';

// Per-effort estimates of instructional days + hours. Rough by design (a Project
// is 2 days for one family, 5 for another), so the parent can adjust them.
const DEFAULT_TIME_EST: Record<Effort, { days: number; hours: number }> = {
  Quick: { days: 1, hours: 0.75 },
  'Half-Day': { days: 1, hours: 3.5 },
  Project: { days: 3, hours: 6 },
};
const TIME_OVERRIDE_KEY = 'al_time_override_v1';
const CUSTOM_SKILLS_KEY = 'al_custom_skills_v1';

// Every activity's skills: the OCR-derived canonical set when we have it, else
// the hand-tagged skillTags (all 120 activities carry those), so the record is
// never blank. Parents can add their own on top to match state requirements.
function baseSkills(slug: string): string[] {
  const canonical = getProductSkills(slug)?.canonical;
  if (canonical && canonical.length) return canonical.slice(0, 6);
  return productDescriptions[slug]?.skillTags?.slice(0, 6) ?? [];
}

function loadCustomSkills(): Record<string, string[]> {
  if (typeof window === 'undefined') return {};
  try { return JSON.parse(localStorage.getItem(CUSTOM_SKILLS_KEY) || '{}'); } catch { return {}; }
}

// Small screen-only input for adding a custom skill to an activity.
function SkillAdder({ onAdd }: { onAdd: (v: string) => void }) {
  const [v, setV] = useState('');
  const commit = () => { const t = v.trim(); if (t) onAdd(t); setV(''); };
  return (
    <input
      className="lr-noprint"
      value={v}
      onChange={(e) => setV(e.target.value)}
      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commit(); } }}
      onBlur={commit}
      placeholder="+ add skill"
      aria-label="Add a skill for this activity"
      style={{ fontSize: 11, padding: '2px 8px', borderRadius: 999, border: '1px dashed rgba(61,92,59,0.4)', background: 'transparent', color: '#3d5c3b', width: 92, outline: 'none' }}
    />
  );
}

function loadOverrides(): Record<string, { days: number; hours: number }> {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(TIME_OVERRIDE_KEY) || '{}');
  } catch {
    return {};
  }
}

/** First one or two sentences of a description, for a concise portfolio line. */
function briefly(text: string): string {
  const parts = text.match(/[^.!?]+[.!?]+/g) ?? [text];
  let out = parts[0]?.trim() ?? text;
  if (out.length < 90 && parts[1]) out += ' ' + parts[1].trim();
  return out;
}
import type { PlanActivity } from '@/lib/weekly-plan';
import { PHOTOS_KEY, loadPhotos, resizeImage } from '@/lib/work-photos';
import { nextStop } from '@/lib/next-stop';
import { loadWeek } from '@/lib/week';
import { useEffect } from 'react';

function childLabel(c: Child, i: number) {
  return c.name.trim() || `Child ${i + 1}`;
}

type RangeId = 'all' | 'year' | 'q90' | 'custom';
const RANGES: { id: RangeId; label: string }[] = [
  { id: 'all', label: 'All time' },
  { id: 'year', label: 'This year' },
  { id: 'q90', label: 'Last 90 days' },
  { id: 'custom', label: 'Custom range…' },
];

const fmtShort = (t: number) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

function rangeBounds(id: RangeId, from?: string, to?: string): { start: number; end: number; label: string } {
  const now = new Date();
  const end = now.getTime();
  if (id === 'year') {
    const s = new Date(now.getFullYear(), 0, 1).getTime();
    return { start: s, end, label: `Jan 1 – ${fmtShort(end)}` };
  }
  if (id === 'q90') {
    const s = end - 90 * 24 * 60 * 60 * 1000;
    return { start: s, end, label: `${fmtShort(s)} – ${fmtShort(end)}` };
  }
  if (id === 'custom') {
    const s = from ? new Date(`${from}T00:00:00`).getTime() : 0;
    const e = to ? new Date(`${to}T23:59:59`).getTime() : end;
    return { start: s, end: e, label: `${from ? fmtShort(s) : 'Start'} – ${to ? fmtShort(e) : 'Now'}` };
  }
  return { start: 0, end, label: 'All time' };
}

/** Short label for the range button (compact, no year on presets). */
function rangeButtonLabel(id: RangeId): string {
  return RANGES.find((r) => r.id === id)?.label.replace('…', '') ?? 'All time';
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

const COVER_KEY = 'al_record_cover_v1';
const FRAMES_KEY = 'al_photo_frames_v1';

/* ── Photo framing ────────────────────────────────────────────────────────
   Every work photo shows in a 4:3 frame (card, thumbnail, printout). A saved
   frame is the image's size and offset as percentages of that frame, so it
   renders the same at any size. r = the photo's width/height, z = zoom (1 =
   just covers the frame), l/t = left/top offset in % of the frame. */
type PhotoFrame = { r: number; z: number; l: number; t: number };
const FRAME_RATIO = 4 / 3;

/** A short, stable id for one photo (the stored photo is a long data URL). */
function frameKey(photoKey: string, url: string): string {
  let h = 5381;
  for (let i = 0; i < url.length; i += Math.max(1, Math.floor(url.length / 4000))) h = ((h << 5) + h + url.charCodeAt(i)) | 0;
  return `${photoKey}|${url.length}|${(h >>> 0).toString(36)}`;
}

/** Size of the photo in % of the frame at zoom z (before offsetting). */
function frameSize(r: number, z: number) {
  const w = r > FRAME_RATIO ? (r / FRAME_RATIO) * 100 : 100;
  const h = r > FRAME_RATIO ? 100 : (FRAME_RATIO / r) * 100;
  return { w: w * z, h: h * z };
}
const clampOff = (v: number, size: number) => Math.min(0, Math.max(100 - size, v));

/** A photo filling its (position:relative, sized) parent, framed if saved. */
function FramedImg({ src, alt, frame }: { src: string; alt: string; frame?: PhotoFrame }) {
  if (!frame) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />;
  }
  const { w, h } = frameSize(frame.r, frame.z);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} style={{ position: 'absolute', left: `${frame.l}%`, top: `${frame.t}%`, width: `${w}%`, height: `${h}%`, maxWidth: 'none', display: 'block' }} />
  );
}
type CoverFields = { lastName: string; preparedBy: string; grade: string; schoolYear: string };
const EMPTY_COVER: CoverFields = { lastName: '', preparedBy: '', grade: '', schoolYear: '' };

const PAPER = '0 1px 0 rgba(58,44,23,0.06), 0 18px 36px -22px rgba(58,44,23,0.45)';
const plate: React.CSSProperties = { fontFamily: 'var(--font-plate),sans-serif', fontWeight: 800 };
const mono: React.CSSProperties = { fontFamily: 'var(--font-catalog),monospace', textTransform: 'uppercase', letterSpacing: '0.14em' };
const TILE_TINTS = ['#e6ecdf', '#f4e6d4', '#e3ebee', '#efe3e6'];
const PAGE_SIZE = 9;

export default function LearningRecord({
  activities,
  preview = false,
}: {
  activities: PlanActivity[];
  preview?: boolean;
}) {
  const [children, setChildren] = useState<Child[]>([]);
  const [kidIdx, setKidIdx] = useState(0);
  const [range, setRange] = useState<RangeId>('all');
  const [rangeOpen, setRangeOpen] = useState(false);
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const rangeRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [shown, setShown] = useState(PAGE_SIZE); // cards shown on screen
  const [photos, setPhotos] = useState<Record<string, string[]>>({});
  const [customSkills, setCustomSkills] = useState<Record<string, string[]>>({});
  const [overrides, setOverrides] = useState<Record<string, { days: number; hours: number }>>({});
  const [editTimeKey, setEditTimeKey] = useState<string | null>(null); // which card's time is open
  const [skillsOpen, setSkillsOpen] = useState<string | null>(null); // which card's skills are open
  // optional cover fields for the printout, remembered per kid
  const [covers, setCovers] = useState<Record<string, CoverFields>>({});
  const [bw, setBw] = useState(false); // print in black & white (save colour ink)
  const [printOpen, setPrintOpen] = useState(false);
  // how each work photo sits in its frame (drag + zoom), keyed per photo
  const [frames, setFrames] = useState<Record<string, PhotoFrame>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [own, setOwn] = useState<OwnEntry[]>([]);
  const [logVersion, setLogVersion] = useState(0); // bumped when a date changes
  // the open entry dialog: 'new' for outside learning, else the entry being edited
  const [editing, setEditing] = useState<'new' | { slug: string; child: string; at: string } | null>(null);
  const [framing, setFraming] = useState<{ key: string; url: string; title: string } | null>(null);

  function saveFrame(fk: string, f: PhotoFrame | null) {
    setFrames((prev) => {
      const next = { ...prev };
      if (f) next[fk] = f; else delete next[fk];
      try { localStorage.setItem(FRAMES_KEY, JSON.stringify(next)); notifyLocalChanged(); } catch { /* ignore */ }
      return next;
    });
  }

  function setOverride(key: string, base: { days: number; hours: number }, field: 'days' | 'hours', value: number) {
    setOverrides((prev) => {
      const cur = prev[key] ?? base;
      const next = { ...prev, [key]: { ...cur, [field]: Math.max(0, value) } };
      try { localStorage.setItem(TIME_OVERRIDE_KEY, JSON.stringify(next)); notifyLocalChanged(); } catch { /* ignore */ }
      return next;
    });
  }
  function resetOverride(key: string) {
    setOverrides((prev) => {
      const next = { ...prev };
      delete next[key];
      try { localStorage.setItem(TIME_OVERRIDE_KEY, JSON.stringify(next)); notifyLocalChanged(); } catch { /* ignore */ }
      return next;
    });
  }

  async function addPhoto(key: string, file: File) {
    try {
      const url = await resizeImage(file);
      setPhotos((prev) => {
        const next = { ...prev, [key]: [...(prev[key] ?? []), url] };
        try { localStorage.setItem(PHOTOS_KEY, JSON.stringify(next)); } catch { /* quota */ }
        return next;
      });
    } catch { /* ignore bad image */ }
  }
  function removePhoto(key: string, idx: number) {
    const url = photos[key]?.[idx];
    if (url) saveFrame(frameKey(key, url), null);
    setPhotos((prev) => {
      const next = { ...prev, [key]: (prev[key] ?? []).filter((_, i) => i !== idx) };
      if (next[key].length === 0) delete next[key];
      try { localStorage.setItem(PHOTOS_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }

  function addSkill(slug: string, name: string) {
    const v = name.trim();
    if (!v) return;
    setCustomSkills((prev) => {
      const cur = prev[slug] ?? [];
      if (cur.some((s) => s.toLowerCase() === v.toLowerCase()) || baseSkills(slug).some((s) => s.toLowerCase() === v.toLowerCase())) return prev;
      const next = { ...prev, [slug]: [...cur, v] };
      try { localStorage.setItem(CUSTOM_SKILLS_KEY, JSON.stringify(next)); notifyLocalChanged(); } catch { /* ignore */ }
      return next;
    });
  }
  function removeSkill(slug: string, name: string) {
    setCustomSkills((prev) => {
      const next = { ...prev, [slug]: (prev[slug] ?? []).filter((s) => s !== name) };
      if (next[slug].length === 0) delete next[slug];
      try { localStorage.setItem(CUSTOM_SKILLS_KEY, JSON.stringify(next)); notifyLocalChanged(); } catch { /* ignore */ }
      return next;
    });
  }

  useEffect(() => {
    if (!editTimeKey) return;
    const onDoc = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('[data-time-cell]')) setEditTimeKey(null);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [editTimeKey]);

  useEffect(() => {
    if (!rangeOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (rangeRef.current && !rangeRef.current.contains(e.target as Node)) setRangeOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [rangeOpen]);

  useEffect(() => {
    // Guest teaser: show the generic demo family (matches the Home trail), not
    // the browser's real or stale data. The record stays empty (blurred behind
    // the paywall anyway); the point is the chips/header read Maya & Theo.
    if (preview) {
      setChildren(DEMO_KIDS);
      setReady(true);
      return;
    }
    setChildren(loadProfile()?.children ?? []);
    setPhotos(loadPhotos());
    setCustomSkills(loadCustomSkills());
    setOverrides(loadOverrides());
    setNotes(loadNotes());
    setOwn(loadOwn());
    try { setFrames(JSON.parse(localStorage.getItem(FRAMES_KEY) || '{}')); } catch { /* ignore */ }
    try { setCovers(JSON.parse(localStorage.getItem(COVER_KEY) || '{}')); } catch { /* ignore */ }
    setReady(true);
  }, [preview]);

  const bySlug = useMemo(() => {
    const m = new Map<string, PlanActivity>();
    activities.forEach((a) => m.set(a.slug, a));
    return m;
  }, [activities]);

  // The 12 Future-Ready Skills Map areas — the same taxonomy the Library and
  // Focus areas use. An activity can build several, so coverage is richer than
  // a one-category-per-activity count.
  const catUniverse = useMemo(() => {
    const m = new Map<string, { label: string; color: string }>();
    for (const t of TERRITORIES) m.set(t.slug, { label: t.name, color: t.color });
    return m;
  }, []);

  const kid = children[kidIdx];
  const kidId = kid ? (kid.id ?? childLabel(kid, kidIdx)) : '';
  const bounds = rangeBounds(range, customFrom, customTo);

  // Back to the first screenful whenever the filtered set changes.
  useEffect(() => { setShown(PAGE_SIZE); }, [kidId, range, customFrom, customTo]);

  const record = useMemo(() => {
    const ownBySlug = new Map(own.map((o) => [ownSlug(o.id), o]));
    const log: { slug: string; child: string; at: string }[] = preview
      ? []
      : [...completionLog(), ...own.map((o) => ({ slug: ownSlug(o.id), child: o.child, at: o.at }))];
    const rows = log
      .filter((c) => c.child === kidId)
      .filter((c) => {
        const t = Date.parse(c.at);
        return t >= bounds.start && t <= bounds.end;
      })
      .map((c) => {
        const mine = ownBySlug.get(c.slug);
        return { ...c, a: mine ? ownActivity(mine) : bySlug.get(c.slug), own: mine, areas: mine ? mine.areas : territoriesForSlug(c.slug) };
      })
      .filter((r): r is typeof r & { a: PlanActivity } => Boolean(r.a))
      .sort((x, y) => y.at.localeCompare(x.at)); // newest first

    // completions per Skills-Map area (an activity builds several, so it counts
    // toward each area it develops)
    const catCount: Record<string, number> = {};
    for (const r of rows) for (const terr of r.areas) catCount[terr] = (catCount[terr] ?? 0) + 1;
    const covered = Object.keys(catCount).length;

    return { rows, catCount, covered };
    // logVersion: completionLog() reads storage, so a date change needs a nudge
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kidId, bySlug, bounds.start, bounds.end, own, logVersion, preview]);

  if (!ready) return null;

  if (children.length === 0) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40, textAlign: 'center', color: '#6f6c63' }}>
        Add your kids first, then their learning record fills in automatically.
      </div>
    );
  }

  const kidName = childLabel(kid, kidIdx);
  const age = childAge(kid);
  const cover = covers[kidId] ?? EMPTY_COVER;
  function setCover(field: keyof CoverFields, value: string) {
    setCovers((prev) => {
      const next = { ...prev, [kidId]: { ...(prev[kidId] ?? EMPTY_COVER), [field]: value } };
      try { localStorage.setItem(COVER_KEY, JSON.stringify(next)); notifyLocalChanged(); } catch { /* ignore */ }
      return next;
    });
  }
  // Nothing finished yet: show what an entry looks like and where to start,
  // instead of a page of zeros.
  const firstTime = !preview && !completionLog().some((c) => c.child === kidId) && !own.some((o) => o.child === kidId);
  const upNextSlug = firstTime ? nextStop({ children, kidId, kid, items: loadWeek(), activities }).slug : undefined;
  const genDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const cats = [...catUniverse.entries()]
    .map(([slug, meta]) => ({ slug, ...meta, n: record.catCount[slug] ?? 0 }))
    .sort((a, b) => b.n - a.n);
  const maxCat = Math.max(1, ...cats.map((c) => c.n));

  // Per-row time: a manual override for that activity if set, else the effort
  // estimate. Editing one row flows straight into the totals.
  const rowKey = entryKey;
  const rowEst = (r: { slug: string; child: string; at: string; a: PlanActivity; own?: OwnEntry }) =>
    overrides[rowKey(r)] ?? (r.own ? { days: 1, hours: r.own.hours } : DEFAULT_TIME_EST[r.a.effort]);
  const timeLabel = (e: { days: number; hours: number }) => {
    const hrs = e.hours < 1 ? `${Math.round(e.hours * 60)} min` : `${e.hours} ${e.hours === 1 ? 'hr' : 'hrs'}`;
    return `≈ ${hrs}${e.days > 1 ? ` · ${e.days} days` : ''}`;
  };
  const areasOf = (slugs: string[]) => slugs.map((s) => ({ slug: s, ...catUniverse.get(s)! })).filter((t) => t.label);

  const estTotals = record.rows.reduce(
    (acc, r) => {
      const e = rowEst(r);
      acc.days += e.days;
      acc.hours += e.hours;
      return acc;
    },
    { days: 0, hours: 0 },
  );
  const roundHrs = Math.round(estTotals.hours * 10) / 10;
  const stats = [
    { n: `${record.rows.length}`, l: record.rows.length === 1 ? 'Activity completed' : 'Activities completed' },
    { n: `${record.covered} of ${catUniverse.size}`, l: 'Skill areas reached' },
    { n: `≈ ${estTotals.days}`, l: 'Days (estimated)' },
    { n: `≈ ${roundHrs}`, l: 'Hours (estimated)' },
  ];
  const coverLine = [cover.preparedBy && `Prepared by ${cover.preparedBy}`, cover.grade && `Grade ${cover.grade}`, cover.schoolYear && `School year ${cover.schoolYear}`].filter(Boolean).join(' · ');

  const kidIds = children.map((c, i) => c.id ?? childLabel(c, i));
  const kidLabel = (id: string) => childLabel(children[kidIds.indexOf(id)], kidIds.indexOf(id));

  function openDraft(): { draft: EntryDraft; together: string[] } {
    if (editing === 'new' || !editing) {
      return { draft: { day: dayOf(new Date()), note: '', title: '', hours: 1, areas: [], kids: [kidId] }, together: [] };
    }
    const mine = own.find((o) => ownSlug(o.id) === editing.slug);
    // Same activity logged for a sibling the same day: usually one afternoon.
    const together = mine ? [] : [...new Set(completionLog()
      .filter((c) => c.slug === editing.slug && c.child !== editing.child && dayOf(c.at) === dayOf(editing.at) && kidIds.includes(c.child))
      .map((c) => c.child))];
    return {
      draft: { day: dayOf(editing.at), note: notes[entryKey(editing)] ?? '', title: mine?.title ?? '', hours: mine?.hours ?? 1, areas: mine?.areas ?? [], kids: [editing.child] },
      together,
    };
  }

  /** Returns an error to show, or null when it saved. */
  function saveEntry(d: EntryDraft, alsoKids: string[]): string | null {
    if (!editing) return null;
    const full = 'This browser has no room left. Removing a few photos will help.';
    const nextNotes = { ...notes };
    const putNote = (k: string, text: string) => { if (text.trim()) nextNotes[k] = text.trim(); else delete nextNotes[k]; };

    if (editing === 'new') {
      const at = timeForDay(d.day);
      if (!at) return 'Pick a day that has already happened.';
      const stamp = Date.now().toString(36);
      const added = d.kids.map((child, i) => ({ id: `${stamp}${i}`, child, title: d.title.trim(), at, hours: d.hours, areas: d.areas }));
      const list = [...own, ...added];
      if (!saveOwn(list)) return full;
      for (const o of added) putNote(entryKey({ slug: ownSlug(o.id), child: o.child, at }), d.note);
      setOwn(list);
      saveNotes(nextNotes); setNotes(nextNotes);
      setEditing(null);
      return null;
    }

    const moved = d.day !== dayOf(editing.at);
    const to = moved ? timeForDay(d.day) : editing.at;
    if (!to) return 'Pick a day that has already happened.';
    let movedNotes = nextNotes;
    let movedTimes = overrides;
    const move = (from: { slug: string; child: string; at: string }, at: string) => {
      const next = entryKey({ ...from, at });
      movedNotes = moveKey(movedNotes, entryKey(from), next);
      movedTimes = moveKey(movedTimes, entryKey(from), next);
      return next;
    };

    let key = entryKey(editing);
    const mine = own.find((o) => ownSlug(o.id) === editing.slug);
    if (mine) {
      const list = own.map((o) => (o === mine ? { ...o, title: d.title.trim(), at: to, hours: d.hours, areas: d.areas } : o));
      if (!saveOwn(list)) return full;
      setOwn(list);
      key = move(editing, to);
      // The hours were just set here, so they win over an older time edit.
      if (d.hours !== mine.hours && key in movedTimes) { movedTimes = { ...movedTimes }; delete movedTimes[key]; }
    } else if (moved) {
      const old = dayOf(editing.at);
      const siblings = completionLog().filter((c) => c.slug === editing.slug && alsoKids.includes(c.child) && dayOf(c.at) === old);
      for (const c of [editing, ...siblings]) {
        const at = moveCompletion(c.slug, c.child, c.at, to);
        if (!at) continue;
        const k = move(c, at);
        if (c === editing) key = k;
      }
      setLogVersion((v) => v + 1);
    }
    movedNotes = { ...movedNotes };
    if (d.note.trim()) movedNotes[key] = d.note.trim(); else delete movedNotes[key];
    if (!saveNotes(movedNotes)) return full;
    setNotes(movedNotes);
    if (movedTimes !== overrides) {
      setOverrides(movedTimes);
      try { localStorage.setItem(TIME_OVERRIDE_KEY, JSON.stringify(movedTimes)); notifyLocalChanged(); } catch { /* ignore */ }
    }
    setEditing(null);
    return null;
  }

  /** Only outside learning can be deleted here; its note and photos go too. */
  function deleteOwn() {
    if (!editing || editing === 'new') return;
    const pkey = `${editing.slug}__${editing.child}`;
    const list = own.filter((o) => ownSlug(o.id) !== editing.slug);
    saveOwn(list); setOwn(list);
    const n = { ...notes }; delete n[entryKey(editing)];
    saveNotes(n); setNotes(n);
    setPhotos((prev) => {
      const next = { ...prev }; delete next[pkey];
      try { localStorage.setItem(PHOTOS_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
    setEditing(null);
  }

  function doPrint() {
    setPrintOpen(false);
    // let the dialog unmount before the print snapshot is taken
    window.setTimeout(() => window.print(), 60);
  }

  return (
    <div className="lr-page" style={{ background: 'linear-gradient(180deg,var(--am-bg1),var(--am-bg2))', minHeight: '100vh', paddingBottom: 60, color: 'var(--am-ink)' }}>
      <style>{`
        .lr-printonly { display: none; }
        .lr-bw { filter: grayscale(1); }
        .lr-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
        @media (min-width:760px){.lr-stats{grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}}
        .lr-areas{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
        @media (min-width:560px){.lr-areas{grid-template-columns:repeat(3,minmax(0,1fr))}}
        @media (min-width:860px){.lr-areas{grid-template-columns:repeat(6,minmax(0,1fr))}}
        .lr-cards{display:grid;gap:22px;align-items:start}
        @media (min-width:640px){.lr-cards{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media (min-width:980px){.lr-cards{grid-template-columns:repeat(3,minmax(0,1fr))}}
        .lr-card{transition:transform .2s ease}
        .lr-card:hover{transform:rotate(0deg)!important}
        .lr-adjust{transition:transform .15s ease}.lr-adjust:hover{transform:translateY(-1px)}
        .lr-drop:hover{border-color:rgba(88,129,87,.55)!important;color:#3d5c3b!important}
        .lr-time-pop{right:auto;left:0}
        @media print {
          .lr-noprint { display: none !important; }
          .lr-printonly { display: block !important; }
          nav, footer, header[class] { display: none !important; }
          .lr-page { background: #fff !important; padding: 0 !important; min-height: 0 !important; }
          /* own inner margin too, so the sheet never touches the paper edge even
             when the print window's margins are set to None */
          .lr-doc { box-sizing: border-box; width: 100%; max-width: 100%; padding: 0.35in 0.4in; }
          .lr-doc table { table-layout: fixed; width: 100%; }
          .lr-doc td { overflow-wrap: anywhere; }
          .lr-doc, .lr-doc * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          .lr-log-row { break-inside: avoid; page-break-inside: avoid; }
          @page { margin: 0.5in; }
        }
      `}</style>

      {/* ══ SCREEN: the scrapbook ══════════════════════════════════════════ */}
      <div className="lr-noprint">
        <header style={{ position: 'relative', overflow: 'hidden', background: 'linear-gradient(180deg, var(--am-sky1), var(--am-sky2))', padding: 'clamp(22px,3vw,32px) clamp(16px,4vw,40px) clamp(34px,4vw,48px)' }}>
          <HeroScene tone="light" hillHeight={100} />
          <div style={{ position: 'relative', maxWidth: 1080, margin: '0 auto' }}>
            <div style={{ ...mono, fontSize: 12, fontWeight: 700, color: 'var(--am-trail)' }}>Learning record</div>
            <h1 style={{ ...plate, fontSize: 'clamp(34px,6vw,56px)', letterSpacing: '-0.03em', lineHeight: 1, margin: '8px 0 0', color: 'var(--am-ink)' }}>
              {range === 'all' ? `${kidName}'s learning so far` : range === 'year' ? `${kidName}'s year so far` : `${kidName}'s learning`}
            </h1>
            <p style={{ fontSize: 16.5, color: 'var(--am-muted)', margin: '12px 0 0', maxWidth: '52ch', lineHeight: 1.55 }}>
              Everything {kidName} finishes lands here on its own. Add photos, notes and learning from anywhere else, then print it as a portfolio whenever you need one.
            </p>
          </div>
        </header>

        <div style={{ maxWidth: 1080, margin: '0 auto', padding: 'clamp(22px,3.5vw,36px) clamp(16px,4vw,40px) 0' }}>
          {/* controls */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 24 }}>
            {children.length > 1 && children.map((c, i) => (
              <button key={c.id ?? i} type="button" onClick={() => setKidIdx(i)} aria-pressed={i === kidIdx} style={chip(i === kidIdx)}>{childLabel(c, i)}</button>
            ))}
            {/* Time range — one dropdown with presets + a custom range */}
            <div ref={rangeRef} style={{ position: 'relative', marginLeft: children.length > 1 ? 6 : 0, display: firstTime ? 'none' : undefined }}>
              <button
                type="button"
                onClick={() => setRangeOpen((o) => !o)}
                aria-haspopup="menu"
                aria-expanded={rangeOpen}
                style={{ ...chip(range !== 'all'), display: 'inline-flex', alignItems: 'center', gap: 7, whiteSpace: 'nowrap' }}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4" /></svg>
                {range === 'custom' ? (customFrom || customTo ? bounds.label : 'Custom range') : rangeButtonLabel(range)}
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transform: rangeOpen ? 'rotate(180deg)' : 'none', transition: 'transform .15s' }}><path d="M6 9l6 6 6-6" /></svg>
              </button>
              {rangeOpen && (
                <div role="menu" style={{ position: 'absolute', left: 0, top: 'calc(100% + 6px)', zIndex: 50, width: 'min(232px, calc(100vw - 44px))', background: '#fffdf9', border: '1px solid rgba(61,92,59,0.18)', borderRadius: 12, boxShadow: '0 20px 44px -18px rgba(45,58,46,0.5)', padding: 6 }}>
                  {RANGES.filter((r) => r.id !== 'custom').map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => { setRange(r.id); setRangeOpen(false); }}
                      style={{ display: 'block', width: '100%', textAlign: 'left', padding: '9px 11px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 13.5, fontWeight: range === r.id ? 700 : 500, background: range === r.id ? '#E6EBDF' : 'transparent', color: range === r.id ? '#3d5c3b' : '#54524b' }}
                    >
                      {r.label}
                    </button>
                  ))}
                  <div style={{ borderTop: '1px solid rgba(61,92,59,0.12)', margin: '5px 4px' }} />
                  <div style={{ padding: '4px 7px 7px' }}>
                    <div style={{ ...mono, fontSize: 10, letterSpacing: '.08em', color: 'var(--am-gold)', marginBottom: 6 }}>Custom range</div>
                    <label style={dateRow}><span style={dateLbl}>From</span>
                      <input type="date" value={customFrom} max={customTo || undefined} onChange={(e) => { setCustomFrom(e.target.value); setRange('custom'); }} style={dateInput} />
                    </label>
                    <label style={{ ...dateRow, marginTop: 6 }}><span style={dateLbl}>To</span>
                      <input type="date" value={customTo} min={customFrom || undefined} onChange={(e) => { setCustomTo(e.target.value); setRange('custom'); }} style={dateInput} />
                    </label>
                  </div>
                </div>
              )}
            </div>
            <button type="button" onClick={() => setPrintOpen(true)} className="hover:brightness-95" style={{ marginLeft: 'auto', display: firstTime ? 'none' : 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 999, fontSize: 14, fontWeight: 700, color: '#faf9f6', background: '#588157', border: 'none', cursor: 'pointer', whiteSpace: 'nowrap' }}>
              <PrintIcon /> Print the portfolio
            </button>
          </div>

          {firstTime ? <FirstTime kidName={kidName} example={bySlug.get('directions-challenge')} next={upNextSlug ? bySlug.get(upNextSlug) : undefined} onAdd={() => setEditing('new')} /> : (<>
          {/* stat tiles */}
          <div className="lr-stats">
            {stats.map((m, i) => (
              <div key={m.l} style={{ background: TILE_TINTS[i], borderRadius: 16, padding: '18px 18px 16px', transform: `rotate(${[-1, 0.8, -0.6, 1][i]}deg)` }}>
                <div style={{ ...plate, fontSize: 'clamp(28px,4vw,40px)', lineHeight: 1, whiteSpace: 'nowrap' }}>{m.n}</div>
                <div style={{ fontSize: 13, color: 'var(--am-muted)', marginTop: 6 }}>{m.l}</div>
              </div>
            ))}
          </div>
          <p style={{ fontSize: 12.5, color: 'var(--am-muted)', margin: '14px 0 0' }}>
            Days and hours are estimated from each activity&apos;s length. Tap any activity&apos;s time to adjust it.
          </p>

          {/* area tiles */}
          <h2 style={{ ...plate, fontSize: 'clamp(24px,3.4vw,32px)', margin: '40px 0 4px' }}>Where the learning landed</h2>
          <p style={{ fontSize: 14, color: 'var(--am-muted)', margin: '0 0 16px' }}>The 12 areas of the Future-Ready Skills Map. Most activities build more than one.</p>
          <div className="lr-areas">
            {cats.map((c) => (
              <div key={c.slug} style={{ borderRadius: 12, padding: '12px 12px 10px', background: c.n ? c.color : 'transparent', border: c.n ? '1.5px solid transparent' : '1.5px dashed rgba(58,44,23,0.2)', color: c.n ? '#fff' : 'var(--am-muted)' }}>
                <div style={{ ...plate, fontSize: 24, lineHeight: 1 }}>{c.n || <span aria-hidden="true">&middot;</span>}</div>
                <div style={{ fontSize: 12, fontWeight: 600, marginTop: 6, lineHeight: 1.2 }}>{c.label}{c.n ? '' : <span className="sr-only"> (not yet)</span>}</div>
              </div>
            ))}
          </div>

          {/* activity cards */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px 16px', margin: '44px 0 16px' }}>
            <h2 style={{ ...plate, fontSize: 'clamp(24px,3.4vw,32px)', margin: 0 }}>What {kidName} did</h2>
            {!preview && (
              <button type="button" onClick={() => setEditing('new')} style={{ ...chip(false), padding: '9px 16px', fontSize: 13.5 }}>+ Add other learning</button>
            )}
          </div>
          {record.rows.length === 0 ? (
            <p style={{ fontSize: 14.5, color: 'var(--am-muted)', margin: 0, padding: '22px 20px', background: '#fffdf8', borderRadius: 14, boxShadow: PAPER, lineHeight: 1.55 }}>
              Nothing here yet{range !== 'all' ? ' for these dates' : ''}. When {kidName} finishes an activity, tap "We did it!" on the trail or in the guide and it shows up here with the date.
            </p>
          ) : (
            <>
              <div className="lr-cards">
                {record.rows.slice(0, shown).map((r, i) => {
                  const pkey = `${r.slug}__${r.child}`;
                  const pics = photos[pkey] ?? [];
                  const key = rowKey(r);
                  const est = rowEst(r);
                  const overridden = !!overrides[key];
                  const skills = baseSkills(r.a.slug);
                  const extra = customSkills[r.a.slug] ?? [];
                  return (
                    <article key={key} className="lr-card" style={{ background: '#fffdf8', borderRadius: 14, boxShadow: PAPER, transform: `rotate(${[-0.6, 0.5, -0.3, 0.6, -0.5, 0.3][i % 6]}deg)` }}>
                      <div style={{ position: 'relative', aspectRatio: '4 / 3', background: '#f1ece1', borderRadius: '14px 14px 0 0' }}>
                        {pics.length > 0 ? (
                          <>
                            <span style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: '14px 14px 0 0' }}>
                              <FramedImg src={pics[0]} alt={`${kidName}'s work: ${r.a.title}`} frame={frames[frameKey(pkey, pics[0])]} />
                            </span>
                            <button type="button" onClick={() => removePhoto(pkey, 0)} aria-label="Remove this photo" title="Remove photo" style={photoX}>×</button>
                            <button type="button" onClick={() => setFraming({ key: frameKey(pkey, pics[0]), url: pics[0], title: r.a.title })} className="lr-adjust" style={{ position: 'absolute', left: 10, bottom: 10, display: 'inline-flex', alignItems: 'center', gap: 5, background: 'rgba(255,253,248,0.94)', color: '#3d5c3b', fontSize: 12, fontWeight: 700, padding: '5px 10px', borderRadius: 999, border: 'none', cursor: 'pointer', boxShadow: '0 6px 14px -8px rgba(40,30,10,0.55)' }}>
                              <CropIcon /> Adjust
                            </button>
                          </>
                        ) : (
                          <label className="lr-drop" style={{ position: 'absolute', inset: 12, border: '2px dashed rgba(58,44,23,0.2)', borderRadius: 10, display: 'grid', placeItems: 'center', textAlign: 'center', color: 'var(--am-muted)', fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'color .15s,border-color .15s' }}>
                            <span>
                              <CameraIcon />
                              Add a photo of the work
                            </span>
                            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => { const f = e.target.files?.[0]; if (f) addPhoto(pkey, f); e.currentTarget.value = ''; }} />
                          </label>
                        )}
                        <button type="button" onClick={() => setEditing({ slug: r.slug, child: r.child, at: r.at })} aria-label={`Done ${fmtDate(r.at)}. Change the date`} title="Change the date" className="tap" style={{ position: 'absolute', top: 10, left: 10, display: 'inline-flex', alignItems: 'center', gap: 6, border: 'none', cursor: 'pointer', background: '#fffdf8', ...mono, fontSize: 11, fontWeight: 700, padding: '5px 9px', borderRadius: 6, letterSpacing: '0.06em', color: 'var(--am-ink)' }}>
                          {new Date(r.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          <PencilIcon />
                        </button>
                        {!r.own && <span style={{ position: 'absolute', right: 10, bottom: -18, width: 46, aspectRatio: '4 / 5', borderRadius: 5, border: '3px solid #fffdf8', boxShadow: PAPER, overflow: 'hidden', background: r.a.trackColor + '22' }}>
                          {r.a.imageUrl && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={r.a.imageUrl} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', display: 'block' }} />
                          )}
                        </span>}
                      </div>
                      <div style={{ padding: '14px 16px 14px' }}>
                        <h3 style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.25, paddingRight: r.own ? 0 : 44, margin: 0, overflowWrap: 'anywhere' }}>{r.a.title}</h3>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 8 }}>
                          {areasOf(r.areas).map((t) => <span key={t.slug} style={{ fontSize: 11, fontWeight: 600, color: '#fff', background: t.color, padding: '2px 8px', borderRadius: 999 }}>{t.label}</span>)}
                        </div>

                        <button type="button" onClick={() => setEditing({ slug: r.slug, child: r.child, at: r.at })} className="tap" style={{ display: 'block', width: '100%', textAlign: 'left', background: 'none', border: 'none', padding: 0, marginTop: 10, cursor: 'pointer', fontFamily: 'inherit', fontSize: 13.5, lineHeight: 1.5, color: notes[key] ? 'var(--am-ink)' : '#4a6f49', fontWeight: notes[key] ? 400 : 600, overflowWrap: 'anywhere' }}>
                          {notes[key] ?? '+ Add a note'}
                        </button>

                        {/* extra photos, if more than one */}
                        {pics.length > 0 && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10, alignItems: 'center' }}>
                            {pics.slice(1).map((url, pi) => (
                              <span key={pi} style={{ position: 'relative', width: 56, height: 42, borderRadius: 6, overflow: 'hidden', border: '1px solid rgba(61,92,59,0.16)' }}>
                                <button type="button" onClick={() => setFraming({ key: frameKey(pkey, url), url, title: r.a.title })} aria-label="Adjust this photo" title="Adjust photo" style={{ position: 'absolute', inset: 0, padding: 0, border: 'none', cursor: 'pointer', background: 'none' }}>
                                  <FramedImg src={url} alt="Work sample" frame={frames[frameKey(pkey, url)]} />
                                </button>
                                <button type="button" onClick={() => removePhoto(pkey, pi + 1)} aria-label="Remove this photo" style={{ ...photoX, width: 16, height: 16, fontSize: 11, lineHeight: '14px', top: 2, right: 2 }}>×</button>
                              </span>
                            ))}
                            <label style={{ fontSize: 12, fontWeight: 600, color: '#588157', cursor: 'pointer' }}>
                              + Add another photo
                              <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => { const f = e.target.files?.[0]; if (f) addPhoto(pkey, f); e.currentTarget.value = ''; }} />
                            </label>
                          </div>
                        )}

                        {/* time + skills */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 12, paddingTop: 10, borderTop: '1px dashed rgba(61,92,59,0.16)' }}>
                          <div style={{ position: 'relative' }} data-time-cell>
                            <button
                              type="button"
                              onClick={() => setEditTimeKey(editTimeKey === key ? null : key)}
                              title="Adjust the time for this activity"
                              className="tap"
                              style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontSize: 12.5, color: overridden ? '#588157' : 'var(--am-muted)', fontWeight: overridden ? 600 : 400 }}
                            >
                              {timeLabel(est)}
                              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ opacity: 0.55 }}><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
                            </button>
                            {editTimeKey === key && (
                              <div className="lr-time-pop" style={{ position: 'absolute', bottom: 'calc(100% + 6px)', zIndex: 40, width: 174, background: '#fffdf9', border: '1px solid rgba(61,92,59,0.18)', borderRadius: 10, boxShadow: '0 16px 34px -16px rgba(45,58,46,0.5)', padding: 10 }}>
                                <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '7px 8px', alignItems: 'center' }}>
                                  <span style={{ fontSize: 12, color: 'var(--am-muted)' }}>Hours</span>
                                  <input type="number" min={0} step={0.25} value={est.hours} onChange={(e) => setOverride(key, est, 'hours', Number(e.target.value))} style={estNum} />
                                  <span style={{ fontSize: 12, color: 'var(--am-muted)' }}>Days</span>
                                  <input type="number" min={0} step={0.5} value={est.days} onChange={(e) => setOverride(key, est, 'days', Number(e.target.value))} style={estNum} />
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 9 }}>
                                  {overridden ? (
                                    <button type="button" onClick={() => resetOverride(key)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontSize: 11.5, color: 'var(--am-muted)', textDecoration: 'underline' }}>Reset</button>
                                  ) : <span />}
                                  <button type="button" onClick={() => setEditTimeKey(null)} style={{ fontSize: 12, fontWeight: 600, color: '#faf9f6', background: '#588157', border: 'none', borderRadius: 8, padding: '5px 12px', cursor: 'pointer' }}>Done</button>
                                </div>
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => setSkillsOpen(skillsOpen === key ? null : key)}
                            aria-expanded={skillsOpen === key}
                            className="tap"
                            style={{ marginLeft: 'auto', background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontSize: 12.5, fontWeight: 600, color: '#588157' }}
                          >
                            {skills.length + extra.length ? `Skills (${skills.length + extra.length})` : 'Add skills'} {skillsOpen === key ? '−' : '+'}
                          </button>
                        </div>
                        {skillsOpen === key && (
                          <div style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: 5, alignItems: 'center' }}>
                            {skills.map((s) => (
                              <span key={s} style={{ fontSize: 11, color: '#3d5c3b', background: 'rgba(61,92,59,0.09)', border: '1px solid rgba(61,92,59,0.18)', borderRadius: 999, padding: '2px 8px' }}>{s}</span>
                            ))}
                            {extra.map((s) => (
                              <span key={s} style={{ fontSize: 11, color: '#7a3d24', background: 'rgba(201,123,92,0.12)', border: '1px solid rgba(201,123,92,0.3)', borderRadius: 999, padding: '2px 3px 2px 8px', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                {s}
                                <button type="button" onClick={() => removeSkill(r.a.slug, s)} aria-label={`Remove ${s}`} style={{ border: 'none', background: 'rgba(201,123,92,0.22)', color: '#7a3d24', borderRadius: '50%', width: 15, height: 15, lineHeight: '13px', fontSize: 11, cursor: 'pointer', padding: 0 }}>×</button>
                              </span>
                            ))}
                            <SkillAdder onAdd={(v) => addSkill(r.a.slug, v)} />
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
              {record.rows.length > shown && (
                <div style={{ textAlign: 'center', marginTop: 28 }}>
                  <button type="button" onClick={() => setShown((n) => n + PAGE_SIZE)} style={{ ...chip(false), padding: '10px 20px', fontSize: 14 }}>
                    Show more ({record.rows.length - shown} left)
                  </button>
                </div>
              )}
            </>
          )}
          </>)}

          <p style={{ fontSize: 12, color: 'var(--am-muted)', lineHeight: 1.55, margin: '44px 0 0', maxWidth: '80ch' }}>
            The printed portfolio is designed to support common homeschool portfolio requirements (a dated log of educational activities and progress across skill areas). Requirements vary by state; check your state&apos;s rules and, where required, have a qualified evaluator review it.
          </p>
        </div>
      </div>

      {/* ══ PRINT: the clean document ═════════════════════════════════════ */}
      <div className={`lr-printonly lr-doc${bw ? ' lr-bw' : ''}`} style={{ color: '#2b2a26', background: '#fff' }}>
        <div style={{ borderBottom: '2px solid #588157', paddingBottom: 14, marginBottom: 18 }}>
          <div style={{ ...mono, fontSize: 10.5, fontWeight: 700, color: '#b8862f' }}>Anywhere Learning · Home Education Record</div>
          <h1 style={{ ...plate, fontSize: 34, color: '#3d5c3b', margin: '6px 0 4px', lineHeight: 1.05 }}>{kidName}{cover.lastName ? ` ${cover.lastName}` : ''}&apos;s Learning Record</h1>
          <div style={{ fontSize: 12.5, color: '#6f6c63' }}>{age != null ? `Age ${age} · ` : ''}{bounds.label} · generated {genDate}</div>
          {coverLine && <div style={{ fontSize: 12.5, color: '#6f6c63', marginTop: 3 }}>{coverLine}</div>}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 18 }}>
          {stats.map((m, i) => (
            <div key={m.l} style={{ padding: '2px 12px', borderLeft: i ? '1px solid rgba(61,92,59,0.18)' : 'none' }}>
              <div style={{ ...plate, fontSize: 24, color: '#3d5c3b', lineHeight: 1 }}>{m.n}</div>
              <div style={{ fontSize: 10.5, color: '#6f6c63', marginTop: 4 }}>{m.l}</div>
            </div>
          ))}
        </div>

        <h2 style={docH2}>Coverage by area</h2>
        <p style={docNote}>Which Future-Ready skills the completed activities build. Most activities build several areas, so each counts toward more than one.</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px 28px', breakInside: 'avoid' }}>
          {cats.map((c) => (
            <div key={c.slug} style={{ display: 'grid', gridTemplateColumns: '140px 1fr 22px', gap: 8, alignItems: 'center', fontSize: 11.5, opacity: c.n ? 1 : 0.5 }}>
              <span>{c.label}</span>
              <span style={{ height: 8, borderRadius: 8, background: 'rgba(88,129,87,0.12)' }}><span style={{ display: 'block', height: '100%', width: `${(c.n / maxCat) * 100}%`, background: c.color, borderRadius: 8 }} /></span>
              <span style={{ textAlign: 'right', color: '#6f6c63' }}>{c.n || '–'}</span>
            </div>
          ))}
        </div>

        <section className="lr-log-section" style={{ marginTop: 22 }}>
          <h2 style={docH2}>Log of activities</h2>
          <p style={docNote}>Every activity completed, newest first. A dated log of educational work.</p>
          {record.rows.length === 0 ? (
            <p style={{ fontSize: 12.5, color: '#6f6c63' }}>Nothing recorded in this range.</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11.5 }}>
              <thead>
                <tr style={{ ...mono, fontSize: 8.5, color: '#b8862f', textAlign: 'left' }}>
                  <th style={{ padding: '6px 6px 6px 0', fontWeight: 700, width: 78 }}>Date</th>
                  <th style={{ padding: 6, fontWeight: 700 }}>Activity</th>
                  <th style={{ padding: 6, fontWeight: 700, width: 118 }}>Areas</th>
                  <th style={{ padding: '6px 0 6px 6px', fontWeight: 700, width: 74, textAlign: 'right' }}>Time</th>
                </tr>
              </thead>
              <tbody>
                {record.rows.map((r) => {
                  const pics = photos[`${r.slug}__${r.child}`] ?? [];
                  const extra = customSkills[r.a.slug] ?? [];
                  return (
                    <tr key={rowKey(r)} className="lr-log-row" style={{ borderTop: '1px solid rgba(61,92,59,0.14)', verticalAlign: 'top' }}>
                      <td style={{ padding: '10px 6px 10px 0', color: '#6f6c63' }}>{fmtDate(r.at)}</td>
                      <td style={{ padding: '10px 6px' }}>
                        <div style={{ fontWeight: 700, fontSize: 12.5 }}>{r.a.title}</div>
                        {!r.own && <div style={{ color: '#6f6c63', marginTop: 2, lineHeight: 1.45 }}>{briefly(productDescriptions[r.a.slug]?.opening ?? r.a.excerpt)}</div>}
                        {notes[rowKey(r)] && <div style={{ marginTop: 4, lineHeight: 1.45 }}><b>Note:</b> {notes[rowKey(r)]}</div>}
                        {baseSkills(r.a.slug).length + extra.length > 0 && <div style={{ marginTop: 4, color: '#3d5c3b' }}><b>Skills:</b> {[...baseSkills(r.a.slug), ...extra].join(', ')}</div>}
                        {pics.length > 0 && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                            {pics.map((url, pi) => (
                              <span key={pi} style={{ position: 'relative', display: 'block', width: 172, aspectRatio: '4 / 3', borderRadius: 8, overflow: 'hidden' }}>
                                <FramedImg src={url} alt="Work sample" frame={frames[frameKey(`${r.slug}__${r.child}`, url)]} />
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '10px 6px', color: '#6f6c63' }}>{areasOf(r.areas).map((t) => t.label).join(', ') || r.a.categoryLabel}</td>
                      <td style={{ padding: '10px 0 10px 6px', textAlign: 'right', lineHeight: 1.35 }}>{timeLabel(rowEst(r)).replace(' · ', '\n').split('\n').map((t, ti) => <span key={ti} style={{ display: 'block' }}>{t}</span>)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>

        <p style={{ fontSize: 10.5, color: '#6f6c63', lineHeight: 1.5, margin: '20px 0 0', borderTop: '1px solid rgba(61,92,59,0.14)', paddingTop: 10 }}>
          This record is generated from the family&apos;s completed Anywhere Learning activities and the learning the family added. It is designed to support common homeschool portfolio requirements (a dated log of educational activities and progress across skill areas). Requirements vary by state; check your state&apos;s specific rules and, where required, have a qualified evaluator review your portfolio.
        </p>
      </div>

      {framing && (
        <PhotoFramer
          url={framing.url}
          title={framing.title}
          initial={frames[framing.key]}
          onSave={(f) => { saveFrame(framing.key, f); setFraming(null); }}
          onClose={() => setFraming(null)}
        />
      )}

      {editing && (() => {
        const { draft, together } = openDraft();
        const target = editing === 'new' ? null : editing;
        const guide = target && !isOwn(target.slug) ? bySlug.get(target.slug) : null;
        return (
          <RecordEntryDialog
            key={target ? entryKey(target) : 'new'}
            mode={editing === 'new' ? 'new' : guide ? 'guide' : 'own'}
            guideTitle={guide?.title}
            initial={draft}
            kids={kidIds.map((id) => ({ id, name: kidLabel(id) }))}
            together={together}
            onSave={saveEntry}
            onDelete={deleteOwn}
            onClose={() => setEditing(null)}
          />
        );
      })()}

      {printOpen && (
        <PrintSetup
          kidName={kidName}
          count={record.rows.length}
          rangeLabel={bounds.label}
          cover={cover}
          onCover={setCover}
          bw={bw}
          onBw={setBw}
          onPrint={doPrint}
          onClose={() => setPrintOpen(false)}
        />
      )}
    </div>
  );
}

/** Outside learning in the shape the cards and the printout already use. */
function ownActivity(o: OwnEntry): PlanActivity {
  return {
    slug: ownSlug(o.id), title: o.title, excerpt: '', imageUrl: null, category: 'own', categoryLabel: 'Other learning',
    ageMin: 0, ageMax: 99, effort: 'Quick', trackColor: '#588157', trackDeep: '#3d5c3b',
  };
}

/* ── the "set up the printout" dialog ──────────────────────────────────── */
function PrintSetup({
  kidName, count, rangeLabel, cover, onCover, bw, onBw, onPrint, onClose,
}: {
  kidName: string;
  count: number;
  rangeLabel: string;
  cover: CoverFields;
  onCover: (f: keyof CoverFields, v: string) => void;
  bw: boolean;
  onBw: (v: boolean) => void;
  onPrint: () => void;
  onClose: () => void;
}) {
  const trapRef = useFocusTrap(true);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  const label = (t: string) => <div style={{ ...mono, fontSize: 10.5, fontWeight: 700, color: 'var(--am-trail)', marginBottom: 8 }}>{t}</div>;
  return (
    <div className="lr-noprint" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }} style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(30,24,16,0.55)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div ref={trapRef} role="dialog" aria-modal="true" aria-label="Print the portfolio" style={{ position: 'relative', width: '100%', maxWidth: 420, maxHeight: '90vh', overflowY: 'auto', background: 'var(--am-paper)', borderRadius: 20, padding: 'clamp(20px,4vw,26px)', boxShadow: '0 40px 90px -30px rgba(20,14,6,0.7)' }}>
        <button type="button" onClick={onClose} aria-label="Close" style={{ position: 'absolute', top: 12, right: 12, width: 34, height: 34, borderRadius: '50%', border: 'none', cursor: 'pointer', background: 'rgba(58,44,23,0.08)', color: '#3d3527', fontSize: 18, lineHeight: 1 }}>×</button>
        <h2 style={{ ...plate, fontSize: 24, color: 'var(--am-ink)', margin: '0 40px 4px 0', lineHeight: 1.1 }}>Print the portfolio</h2>
        <p style={{ fontSize: 13.5, color: 'var(--am-muted)', margin: '0 0 18px', lineHeight: 1.5 }}>
          {kidName}&apos;s record, {count} {count === 1 ? 'activity' : 'activities'}, {rangeLabel.toLowerCase() === 'all time' ? 'all time' : rangeLabel}. It prints as a clean document with every activity, photo and skill.
        </p>
        {label('On the cover (optional)')}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <input value={cover.lastName} onChange={(e) => onCover('lastName', e.target.value)} placeholder="Last name" aria-label="Last name" style={preparedInput} />
          <input value={cover.grade} onChange={(e) => onCover('grade', e.target.value)} placeholder="Grade" aria-label="Grade" style={preparedInput} />
          <input value={cover.preparedBy} onChange={(e) => onCover('preparedBy', e.target.value)} placeholder="Prepared by" aria-label="Prepared by" style={preparedInput} />
          <input value={cover.schoolYear} onChange={(e) => onCover('schoolYear', e.target.value)} placeholder="School year" aria-label="School year" style={preparedInput} />
        </div>
        <div style={{ marginTop: 18 }}>
          {label('Print in')}
          <div style={{ display: 'flex', gap: 6 }}>
            <button type="button" onClick={() => onBw(false)} aria-pressed={!bw} style={chip(!bw)}>Color</button>
            <button type="button" onClick={() => onBw(true)} aria-pressed={bw} style={chip(bw)}>Black &amp; white</button>
          </div>
        </div>
        <button type="button" onClick={onPrint} className="hover:brightness-95" style={{ marginTop: 22, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, background: '#588157', color: '#fff', fontWeight: 700, fontSize: 15, padding: '13px', borderRadius: 12, border: 'none', cursor: 'pointer' }}>
          <PrintIcon /> Print or save as PDF
        </button>
        <p style={{ fontSize: 12, color: 'var(--am-muted)', margin: '10px 0 0', textAlign: 'center' }}>To get a PDF, pick &ldquo;Save as PDF&rdquo; in the print window.</p>
      </div>
    </div>
  );
}

/* ── the drag + zoom framer ─────────────────────────────────────────────── */
function PhotoFramer({ url, title, initial, onSave, onClose }: { url: string; title: string; initial?: PhotoFrame; onSave: (f: PhotoFrame | null) => void; onClose: () => void }) {
  const trapRef = useFocusTrap(true);
  const boxRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; l: number; t: number } | null>(null);
  const [f, setF] = useState<PhotoFrame | null>(initial ?? null);

  // Learn the photo's shape, then start centred (or where it was saved).
  useEffect(() => {
    if (initial) return;
    const img = new Image();
    img.onload = () => {
      const r = img.naturalWidth / Math.max(1, img.naturalHeight);
      const { w, h } = frameSize(r, 1);
      setF({ r, z: 1, l: (100 - w) / 2, t: (100 - h) / 2 });
    };
    img.src = url;
  }, [url, initial]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  function move(dl: number, dt: number, from = f) {
    if (!from) return;
    const { w, h } = frameSize(from.r, from.z);
    setF({ ...from, l: clampOff(from.l + dl, w), t: clampOff(from.t + dt, h) });
  }
  function zoomTo(z: number) {
    if (!f) return;
    const a = frameSize(f.r, f.z);
    const b = frameSize(f.r, z);
    // keep the point at the centre of the frame where it is
    const u = (50 - f.l) / a.w;
    const v = (50 - f.t) / a.h;
    setF({ ...f, z, l: clampOff(50 - u * b.w, b.w), t: clampOff(50 - v * b.h, b.h) });
  }
  function onDown(e: React.PointerEvent) {
    if (!f) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, l: f.l, t: f.t };
  }
  function onMove(e: React.PointerEvent) {
    const d = drag.current;
    const box = boxRef.current;
    if (!d || !box || !f) return;
    const dl = ((e.clientX - d.x) / box.clientWidth) * 100;
    const dt = ((e.clientY - d.y) / box.clientHeight) * 100;
    move(dl, dt, { ...f, l: d.l, t: d.t });
  }
  function onKeyMove(e: React.KeyboardEvent) {
    const step = e.shiftKey ? 10 : 3;
    const map: Record<string, [number, number]> = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    const m = map[e.key];
    if (m) { e.preventDefault(); move(m[0], m[1]); }
  }

  const btn = (primary: boolean): React.CSSProperties => ({ fontSize: 14, fontWeight: 700, padding: '11px 18px', borderRadius: 12, border: primary ? 'none' : '1.5px solid rgba(61,92,59,0.25)', background: primary ? '#588157' : '#fffdf9', color: primary ? '#fff' : '#3d5c3b', cursor: 'pointer' });
  return (
    <div className="lr-noprint" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }} style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(30,24,16,0.6)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div ref={trapRef} role="dialog" aria-modal="true" aria-label={`Adjust photo: ${title}`} style={{ width: '100%', maxWidth: 460, background: 'var(--am-paper)', borderRadius: 20, padding: 'clamp(18px,4vw,24px)', boxShadow: '0 40px 90px -30px rgba(20,14,6,0.7)' }}>
        <h2 style={{ ...plate, fontSize: 22, color: 'var(--am-ink)', margin: '0 0 4px' }}>Adjust the photo</h2>
        <p style={{ fontSize: 13.5, color: 'var(--am-muted)', margin: '0 0 14px' }}>Drag to move it, slide to zoom. This is how it shows on the card and in the printout.</p>
        <div
          ref={boxRef}
          tabIndex={0}
          role="img"
          aria-label="Photo frame. Use the arrow keys to move the photo."
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={() => { drag.current = null; }}
          onPointerCancel={() => { drag.current = null; }}
          onKeyDown={onKeyMove}
          style={{ position: 'relative', aspectRatio: '4 / 3', borderRadius: 12, overflow: 'hidden', background: '#e9e3d6', cursor: drag.current ? 'grabbing' : 'grab', touchAction: 'none', userSelect: 'none', outlineOffset: 3 }}
        >
          {f && <FramedImg src={url} alt="" frame={f} />}
          {/* rule-of-thirds guides help line things up */}
          <span aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', backgroundImage: 'linear-gradient(to right, transparent calc(33.33% - 0.5px), rgba(255,255,255,0.45) 33.33%, transparent calc(33.33% + 0.5px), transparent calc(66.66% - 0.5px), rgba(255,255,255,0.45) 66.66%, transparent calc(66.66% + 0.5px)), linear-gradient(to bottom, transparent calc(33.33% - 0.5px), rgba(255,255,255,0.45) 33.33%, transparent calc(33.33% + 0.5px), transparent calc(66.66% - 0.5px), rgba(255,255,255,0.45) 66.66%, transparent calc(66.66% + 0.5px))' }} />
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 16, fontSize: 13, fontWeight: 600, color: 'var(--am-muted)' }}>
          Zoom
          <input type="range" min={1} max={3} step={0.01} value={f?.z ?? 1} onChange={(e) => zoomTo(Number(e.target.value))} style={{ flex: 1, accentColor: '#588157' }} />
        </label>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 18 }}>
          <button type="button" onClick={() => onSave(null)} style={{ background: 'none', border: 'none', padding: 0, fontSize: 13, color: 'var(--am-muted)', textDecoration: 'underline', textUnderlineOffset: 3, cursor: 'pointer' }}>Reset</button>
          <span style={{ flex: 1 }} />
          <button type="button" onClick={onClose} style={btn(false)}>Cancel</button>
          <button type="button" onClick={() => f && onSave(f)} disabled={!f} style={btn(true)}>Save</button>
        </div>
      </div>
    </div>
  );
}

function PencilIcon() {
  return <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ opacity: 0.6 }}><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>;
}
function CropIcon() {
  return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 2v14a2 2 0 0 0 2 2h14" /><path d="M18 22V8a2 2 0 0 0-2-2H2" /></svg>;
}

function PrintIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M6 14h12v7H6z" /></svg>;
}
function CameraIcon() {
  return <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: 'block', margin: '0 auto 6px' }}><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>;
}

function chip(sel: boolean): React.CSSProperties {
  return {
    padding: '7px 13px', borderRadius: 9999, cursor: 'pointer', fontSize: 13, fontWeight: 600,
    background: sel ? '#588157' : '#fffdf9', color: sel ? '#faf9f6' : '#54524b',
    border: `1.5px solid ${sel ? '#588157' : 'rgba(61,92,59,0.2)'}`,
  };
}
/** The Record before anything is finished: one sample entry and the way in. */
function FirstTime({ kidName, example, next, onAdd }: { kidName: string; example?: PlanActivity; next?: PlanActivity; onAdd: () => void }) {
  return (
    <section className="lr-first">
      <style>{`
        .lr-first{display:grid;gap:clamp(24px,4vw,48px);align-items:center}
        @media (min-width:760px){.lr-first{grid-template-columns:minmax(0,1fr) minmax(0,340px)}}
        .lr-first ol{list-style:none;margin:18px 0 0;padding:0;display:grid;gap:12px}
        .lr-first li{display:flex;gap:12px;font-size:15px;line-height:1.5;color:var(--am-ink)}
        .lr-first li span{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:#e6ecdf;color:#3d5c3b;font-size:13px;font-weight:700}
        .lr-first-cta{display:inline-flex;align-items:center;gap:8px;margin-top:22px;padding:12px 20px;border-radius:12px;background:#588157;color:#faf9f6;font-size:15px;font-weight:700;text-decoration:none}
        .lr-first-cta:hover{background:#3d5c3b}
      `}</style>
      <div>
        <h2 style={{ ...plate, fontSize: 'clamp(24px,3.4vw,32px)', lineHeight: 1.1, margin: 0 }}>{kidName}&apos;s first entry is one activity away.</h2>
        <ol>
          <li><span>1</span>Do an activity together.</li>
          <li><span>2</span>Tap &quot;We did it!&quot; on the trail or in the guide. The date, the time it took and the skills fill in on their own.</li>
          <li><span>3</span>Add a photo of the work if you like, and print the whole record whenever you need it.</li>
        </ol>
        <a href="/account/home" className="lr-first-cta">
          {next ? `Next stop: ${next.title}` : 'Go to the trail'} <span aria-hidden="true">&rarr;</span>
        </a>
        <p style={{ fontSize: 14, color: 'var(--am-muted)', margin: '16px 0 0', lineHeight: 1.5 }}>
          Learned something elsewhere, like a museum day or a swimming lesson?{' '}
          <button type="button" onClick={onAdd} className="tap" style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', font: 'inherit', fontWeight: 600, color: '#3d5c3b', textDecoration: 'underline', textUnderlineOffset: 3 }}>Add it here</button>
        </p>
      </div>
      {example && (
        <figure style={{ margin: 0 }}>
          <figcaption style={{ ...mono, fontSize: 11, fontWeight: 700, color: 'var(--am-trail)', marginBottom: 10 }}>Example entry</figcaption>
          <div style={{ background: '#fffdf8', borderRadius: 14, boxShadow: PAPER, transform: 'rotate(-0.6deg)', overflow: 'hidden' }}>
            {example.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <span style={{ position: 'relative', display: 'block', aspectRatio: '4 / 3', overflow: 'hidden' }}><img src={example.imageUrl} alt="" style={{ position: 'absolute', width: '155%', maxWidth: 'none', left: '-27.5%', top: '-87%' }} /></span>
            )}
            <div style={{ padding: '14px 16px 16px' }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>{example.title}</h3>
              <div style={{ fontSize: 12.5, color: 'var(--am-muted)', marginTop: 4 }}>The date you did it · about {Math.round(DEFAULT_TIME_EST[example.effort].hours * 60)} minutes</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 10 }}>
                {baseSkills(example.slug).slice(0, 5).map((s) => (
                  <span key={s} style={{ fontSize: 11.5, fontWeight: 600, color: '#3d5c3b', background: '#e6ecdf', padding: '3px 9px', borderRadius: 999 }}>{s}</span>
                ))}
              </div>
            </div>
          </div>
        </figure>
      )}
    </section>
  );
}

const photoX: React.CSSProperties = { position: 'absolute', top: 8, right: 8, width: 24, height: 24, borderRadius: '50%', border: 'none', background: 'rgba(0,0,0,0.55)', color: '#fff', cursor: 'pointer', fontSize: 15, lineHeight: '22px', padding: 0 };
const preparedInput: React.CSSProperties = { fontSize: 13.5, padding: '9px 11px', borderRadius: 9, border: '1px solid rgba(61,92,59,0.2)', background: '#fffdf9', color: '#2b2a26', width: '100%', minWidth: 0 };
const dateRow: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 8 };
const dateLbl: React.CSSProperties = { fontSize: 12, color: 'var(--am-muted)', width: 34, flex: 'none' };
const dateInput: React.CSSProperties = { flex: 1, minWidth: 0, fontSize: 12.5, padding: '6px 8px', borderRadius: 8, border: '1px solid rgba(61,92,59,0.22)', background: '#faf9f6', color: '#2b2a26' };
const estNum: React.CSSProperties = { width: 62, fontSize: 13, padding: '6px 8px', borderRadius: 8, border: '1px solid rgba(61,92,59,0.22)', background: '#faf9f6', color: '#2b2a26', textAlign: 'center' };
const docH2: React.CSSProperties = { fontFamily: 'var(--font-plate),sans-serif', fontSize: 18, fontWeight: 800, color: '#588157', margin: '0 0 2px' };
const docNote: React.CSSProperties = { fontSize: 11, color: '#6f6c63', margin: '0 0 10px', lineHeight: 1.45 };
