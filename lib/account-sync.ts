/**
 * Cross-device sync glue. Bundles the member's localStorage stores (kids,
 * trail, completions, library status, This Month, Record edits) into one blob that the server persists per
 * member. The <AccountSync> component pulls on load and pushes on change; this
 * module just reads/writes the local keys and signals changes.
 */

const KEYS = {
  profile: 'al_member_profile_v1',
  week: 'al_week_v1',
  completions: 'al_completions_v1',
  status: 'al_account_state_v1',
  onboarded: 'al_onboarded_v1',
  roadmap: 'al_roadmap_v1',
  tourSeen: 'al_tour_seen_v1',
  // the trail's rotation + the plan preferences behind it
  planEngine: 'al_plan_engine_v1',
  planPrefs: 'al_plan_prefs_v1',
  // This Month: accepted / finished challenges and the streak days ticked
  monthChallenge: 'al_month_challenge_v1',
  // Learning Record: edited times, added skills, printout cover, photo framing.
  // (The work photos themselves stay on the device: too big for this blob.)
  timeOverrides: 'al_time_override_v1',
  customSkills: 'al_custom_skills_v1',
  recordCover: 'al_record_cover_v1',
  photoFrames: 'al_photo_frames_v1',
  recordNotes: 'al_record_notes_v1',
  ownLearning: 'al_own_learning_v1',
  // What each kid is working on ("Match what they're learning" in the planner)
  learningMatch: 'al_learning_match_v1',
} as const;

export type AccountState = Partial<Record<keyof typeof KEYS, unknown>>;

export function gatherLocalState(): AccountState {
  if (typeof window === 'undefined') return {};
  const out: AccountState = {};
  for (const k of Object.keys(KEYS) as (keyof typeof KEYS)[]) {
    try {
      const raw = localStorage.getItem(KEYS[k]);
      if (raw) out[k] = JSON.parse(raw);
    } catch {
      /* ignore */
    }
  }
  return out;
}

export function applyServerState(data: AccountState) {
  if (typeof window === 'undefined' || !data) return;
  for (const k of Object.keys(KEYS) as (keyof typeof KEYS)[]) {
    const v = data[k];
    if (v === undefined || v === null) continue;
    try {
      localStorage.setItem(KEYS[k], JSON.stringify(v));
    } catch {
      /* ignore */
    }
  }
}

/** True when this device holds a store the server copy doesn't have yet (e.g.
 *  a store added to KEYS after the member's last sync), so it should be sent up. */
export function hasLocalOnly(server: AccountState, local: AccountState): boolean {
  return (Object.keys(local) as (keyof typeof KEYS)[]).some((k) => server[k] === undefined || server[k] === null);
}

export function isEmptyState(s: AccountState | null | undefined): boolean {
  return !s || (!s.profile && !s.week && !s.completions && !s.status);
}

/**
 * Wipe every member-owned local store. Called when a different member signs in
 * on the same browser so nobody inherits the previous account's kids, plan, or
 * progress. Clears the whole `al_*` namespace (synced keys plus the aux stores
 * for plan prefs, the plan engine, custom skills, and the month challenge).
 */
export function clearLocalState() {
  if (typeof window === 'undefined') return;
  try {
    const doomed: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('al_')) doomed.push(key);
    }
    for (const key of doomed) localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

/** Fire after any local store write so the sync layer can debounce a push. */
export function notifyLocalChanged() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event('al:local-changed'));
}
