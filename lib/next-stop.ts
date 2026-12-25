/**
 * The trail's next stop, worked out from what is saved in this browser. Shared
 * by the Home trail and the guide reader's "We did it!", so both always name
 * the same next activity.
 */

import { completionLog } from './completions';
import { nudgeFor, walkMode } from './kid-roadmap';
import { childAge, type Child } from './member-profile';
import { engineFor, nextForKid, type NextPick } from './plan-engine';
import { loadPrefs } from './plan-prefs';
import { FAMILY_TARGET, type WeekItem } from './week';
import type { PlanActivity } from './weekly-plan';

/** What the engine needs to know about an activity (no descriptions). */
export type StopActivity = Pick<PlanActivity, 'slug' | 'title' | 'imageUrl' | 'category' | 'ageMin' | 'ageMax' | 'effort'>;

export interface NextStop {
  /** Family mode: one shared trail. Otherwise each kid walks their own. */
  family: boolean;
  /** Key the engine's skips, passes and nudge are saved under. */
  scope: string;
  doneSlugs: Set<string>;
  enabledTerritories: Set<string>;
  /** Added from the Library for the whole family; comes before the engine. */
  familyPick?: WeekItem;
  enginePick: NextPick | null;
  slug?: string;
}

export function nextStop(opts: {
  children: Child[];
  /** The kid whose trail this is (individual mode). */
  kidId: string;
  kid?: Child;
  items: WeekItem[];
  activities: StopActivity[];
  /** Guest teaser: a made-up log instead of the saved one. */
  demoLog?: ReturnType<typeof completionLog>;
}): NextStop {
  const { children, kidId, kid, items, activities, demoLog } = opts;
  const family = demoLog ? true : (walkMode() ?? 'family') === 'family';
  const scope = family ? 'family' : kidId;
  const allLogs = demoLog ?? completionLog();
  // family: the shared trail's engine sees the whole family's history (so a
  // solo activity by one kid won't be offered to everyone); individual: just
  // this kid. doneSlugs (lifetime) ranks territory coverage; recentDone (last
  // year) is what's actually excluded, so activities resurface after a year.
  const logs = family ? allLogs : allLogs.filter((l) => l.child === kidId);
  const doneSlugs = new Set(logs.map((l) => l.slug));
  const yearCutoff = Date.now() - 365 * 86400000;
  const recentDone = new Set(logs.filter((l) => Date.parse(l.at) >= yearCutoff).map((l) => l.slug));
  const doneAt = new Map<string, number>();
  logs.forEach((l) => {
    const t = Date.parse(l.at);
    if (!Number.isNaN(t) && t > (doneAt.get(l.slug) ?? 0)) doneAt.set(l.slug, t);
  });
  // family: fit the youngest kid so everyone can join; individual: this kid
  const ages = children.map((c) => childAge(c)).filter((a): a is number => a != null);
  const age = family ? (ages.length ? Math.min(...ages) : null) : kid ? childAge(kid) : null;
  const eng = engineFor(scope);
  const prefs = loadPrefs();
  const enabledTerritories = new Set(prefs.territories);
  const known = new Set(activities.map((a) => a.slug));
  const familyPick = family ? items.find((it) => it.child === FAMILY_TARGET && known.has(it.slug)) : undefined;
  const enginePick = nextForKid({
    age, doneSlugs, recentDone, doneAt,
    passed: eng.passed, skips: eng.skips, nudge: nudgeFor(scope),
    activities, enabledTerritories, enabledEfforts: new Set(prefs.efforts),
  });
  return { family, scope, doneSlugs, enabledTerritories, familyPick, enginePick, slug: familyPick?.slug ?? enginePick?.slug };
}
