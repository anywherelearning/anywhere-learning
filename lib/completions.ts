/**
 * A timestamped log of completed activities (per child). Powers two things:
 *   - persistent progress: the "X done" count survives a page refresh
 *   - resurfacing: the planner re-suggests a done activity only after 9 months,
 *     so favourites can come back year to year (you can always reopen one from
 *     the library before then).
 *
 * Stored in localStorage. `child` is the stable child id.
 */

import { notifyLocalChanged } from './account-sync';

const STORAGE_KEY = 'al_completions_v1';

interface Completion {
  slug: string;
  child: string;
  at: string; // ISO timestamp
}

function read(): Completion[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    // Must be an array: callers do list.push()/iterate, which throw on a
    // non-array blob (a stale/legacy shape) and would kill the whole click.
    return Array.isArray(parsed) ? (parsed as Completion[]) : [];
  } catch {
    return [];
  }
}

function write(list: Completion[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    notifyLocalChanged();
  } catch {
    /* ignore quota errors */
  }
}

export function recordCompletion(slug: string, child: string) {
  const list = read();
  list.push({ slug, child, at: new Date().toISOString() });
  write(list);
}

/**
 * Give one entry its real date. Returns the timestamp it was saved under, or
 * null when the entry isn't there. Two entries never share a timestamp for the
 * same activity and kid: notes and edited times are filed under it.
 */
export function moveCompletion(slug: string, child: string, at: string, to: string): string | null {
  const list = read();
  const entry = list.find((c) => c.slug === slug && c.child === child && c.at === at);
  if (!entry) return null;
  let next = to;
  while (list.some((c) => c !== entry && c.slug === slug && c.child === child && c.at === next)) {
    next = new Date(Date.parse(next) - 1000).toISOString();
  }
  entry.at = next;
  write(list);
  return next;
}

/** Completion counts per child within the last `days` (recent momentum). */
export function recentDoneByChild(days = 30): Record<string, number> {
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  const out: Record<string, number> = {};
  for (const c of read()) {
    if (Date.parse(c.at) >= cutoff) out[c.child] = (out[c.child] || 0) + 1;
  }
  return out;
}

/** The full completion log, oldest first. Powers the trail path: each unique
 *  activity done is one planted step, in the order the family walked them. */
export function completionLog(): { slug: string; child: string; at: string }[] {
  return [...read()].sort((a, b) => a.at.localeCompare(b.at));
}

/** All-time completed slugs per child (deduped). Powers the roadmap's skill
 *  growth: progress is cumulative, so no time window here. */
export function completedSlugsByChild(): Record<string, string[]> {
  const out: Record<string, Set<string>> = {};
  for (const c of read()) {
    (out[c.child] ??= new Set()).add(c.slug);
  }
  return Object.fromEntries(
    Object.entries(out).map(([child, slugs]) => [child, [...slugs]]),
  );
}

/** Slugs completed within the last `months`. The planner excludes these so a
 *  done activity resurfaces only after the window passes. */
export function recentlyDoneSlugs(months = 12, childIds?: readonly string[]): Set<string> {
  const d = new Date();
  d.setMonth(d.getMonth() - months);
  const cutoff = d.getTime();
  const only = childIds && childIds.length ? new Set(childIds) : null;
  const out = new Set<string>();
  for (const c of read()) {
    if (only && !only.has(c.child)) continue;
    if (Date.parse(c.at) >= cutoff) out.add(c.slug);
  }
  return out;
}
