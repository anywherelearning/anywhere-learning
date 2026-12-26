/**
 * What parents add to the Learning Record themselves:
 *   - a short note on any entry
 *   - the real date, when they tapped "We did it!" later
 *   - learning from outside the library (a museum day, swimming lessons)
 *
 * Own entries live in their own store, apart from the completion log, so they
 * never count as library activities on the trail, in Recommended or in emails.
 * All synced with the member's account (lib/account-sync).
 */

import { notifyLocalChanged } from './account-sync';

export const NOTES_KEY = 'al_record_notes_v1';
export const OWN_KEY = 'al_own_learning_v1';
export const NOTE_MAX = 400;
export const TITLE_MAX = 90;

export interface OwnEntry {
  id: string;
  /** Child id. One entry per kid, so each can be edited on its own. */
  child: string;
  title: string;
  /** ISO timestamp. */
  at: string;
  hours: number;
  /** Skills Map area slugs. */
  areas: string[];
}

export const ownSlug = (id: string) => `own:${id}`;
export const isOwn = (slug: string) => slug.startsWith('own:');

/** Which entry a note or an edited time belongs to. */
export const entryKey = (r: { slug: string; child: string; at: string }) => `${r.slug}__${r.child}__${r.at}`;

function load<T>(key: string, empty: T): T {
  if (typeof window === 'undefined') return empty;
  try {
    const v = JSON.parse(localStorage.getItem(key) || 'null');
    return v && typeof v === 'object' && Array.isArray(v) === Array.isArray(empty) ? (v as T) : empty;
  } catch {
    return empty;
  }
}

/** False when the browser has no room left, so the page can say so. */
function save(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    notifyLocalChanged();
    return true;
  } catch {
    return false;
  }
}

export const loadNotes = () => load<Record<string, string>>(NOTES_KEY, {});
export const saveNotes = (n: Record<string, string>) => save(NOTES_KEY, n);
export const loadOwn = () => load<OwnEntry[]>(OWN_KEY, []);
export const saveOwn = (o: OwnEntry[]) => save(OWN_KEY, o);

/** "2026-12-25" in the family's own time zone. */
export function dayOf(iso: string | Date): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * A picked day as a timestamp: noon that day, or right now for today (noon
 * could still be ahead, and a future entry would vanish from the record).
 * Null for a missing, broken or future date.
 */
export function timeForDay(day: string, now: Date = new Date()): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const today = dayOf(now);
  if (day > today || day < '2000-01-01') return null;
  if (day === today) return now.toISOString();
  const d = new Date(`${day}T12:00:00`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/** Move whatever is saved under one key to another (a date change renames it). */
export function moveKey<T>(all: Record<string, T>, from: string, to: string): Record<string, T> {
  if (from === to || !(from in all)) return all;
  const { [from]: v, ...rest } = all;
  return { ...rest, [to]: v };
}
