/**
 * The monthly family challenge (from This Month) as a small shared store, so
 * the Adventure Map home can react to it: an accepted challenge becomes the
 * family's active quest, and a finished one becomes a keepsake medal that stays
 * on the journey and shows on every explorer.
 *
 * One localStorage key, keyed by challengeId ("August:Hand over the morning").
 * Old versions stored a bare "accepted"/"done" string; readChallenges() upgrades
 * those on the fly so nothing breaks.
 */

import { notifyLocalChanged } from './account-sync';

const KEY = 'al_month_challenge_v1';

export type MonthChallengeStatus = 'accepted' | 'done';
/** 'weekly' has a box per week; 'once' is a single thing to do. */
export type ChallengeRhythm = 'weekly' | 'once';

export interface MonthChallengeEntry {
  status: MonthChallengeStatus;
  month: string;
  title: string;
  /** ISO timestamp of the last status change. */
  at: string;
  /** Weeks ticked on This Month (1 to 4). Entries from before 2027 may hold days. */
  days?: number[];
}

export function readChallenges(): Record<string, MonthChallengeEntry> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    const out: Record<string, MonthChallengeEntry> = {};
    for (const [id, v] of Object.entries(raw)) {
      if (v === 'accepted' || v === 'done') {
        const [month, ...rest] = id.split(':');
        out[id] = { status: v, month, title: rest.join(':'), at: '' };
      } else if (v && typeof v === 'object' && 'status' in v) {
        out[id] = v as MonthChallengeEntry;
      }
    }
    return out;
  } catch {
    return {};
  }
}

export function writeChallenge(id: string, entry: MonthChallengeEntry): void {
  if (typeof window === 'undefined') return;
  try {
    const all = JSON.parse(localStorage.getItem(KEY) || '{}');
    all[id] = entry;
    localStorage.setItem(KEY, JSON.stringify(all));
    notifyLocalChanged();
  } catch {
    /* ignore */
  }
}

export function clearChallenge(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    const all = JSON.parse(localStorage.getItem(KEY) || '{}');
    delete all[id];
    localStorage.setItem(KEY, JSON.stringify(all));
    notifyLocalChanged();
  } catch {
    /* ignore */
  }
}

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const GRACE_DAYS = 3;

/** An accepted challenge belongs to its month, plus three days to tap "done". */
function stillOn(e: MonthChallengeEntry, now: Date): boolean {
  const at = Date.parse(e.at);
  // Same month name a year later is a different challenge.
  if (Number.isFinite(at) && now.getTime() - at > 60 * 24 * 60 * 60 * 1000) return false;
  const grace = new Date(now);
  grace.setDate(grace.getDate() - GRACE_DAYS);
  return [now, grace].some((d) => MONTH_NAMES[d.getMonth()] === e.month);
}

/** The challenge the family has accepted and can still finish (most recent). */
export function activeQuest(
  all: Record<string, MonthChallengeEntry> = readChallenges(),
  now: Date = new Date(),
): MonthChallengeEntry | null {
  const accepted = Object.values(all).filter((e) => e.status === 'accepted' && stillOn(e, now));
  if (!accepted.length) return null;
  return accepted.sort((a, b) => (a.at < b.at ? 1 : -1))[0];
}

/** Every finished challenge, newest first — the family's medal shelf. */
export function earnedMedals(all: Record<string, MonthChallengeEntry> = readChallenges()): MonthChallengeEntry[] {
  return Object.values(all)
    .filter((e) => e.status === 'done')
    .sort((a, b) => (a.at < b.at ? 1 : -1));
}
