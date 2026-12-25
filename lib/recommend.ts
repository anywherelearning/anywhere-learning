/**
 * The Library's "Recommended" order: what fits this family next. Pure, so it
 * can be tested. Finished activities go last; the rest rank by the kids' ages,
 * what they're learning, and the Skills Map areas the family has done least,
 * mixing areas so the first page isn't ten of the same kind.
 */

import { CONCEPTS } from './learning-match';
import { STARTERS, STARTER_COUNT } from './plan-engine';
import { territoriesForSlug } from './roadmap';
import { OPT_IN_ONLY_CATEGORIES } from './weekly-plan';

export interface RecommendContext {
  /** Kids' ages; empty when unknown (then every guide fits). */
  ages: number[];
  done: Set<string>;
  /** Concept ids the kids are working on (lib/learning-match). */
  learning: string[];
}

function fitShare(ageRange: string, ages: number[]): number {
  const m = ageRange.match(/(\d+)\D+(\d+)/);
  if (!m || !ages.length) return 1;
  return ages.filter((a) => a >= +m[1] && a <= +m[2]).length / ages.length;
}

export function recommendOrder<T extends { slug: string; ageRange: string; category: string }>(
  list: T[],
  { ages, done, learning }: RecommendContext,
): T[] {
  const matched = new Set(CONCEPTS.filter((c) => learning.includes(c.id)).flatMap((c) => c.matches.map((m) => m.slug)));
  const areaDone: Record<string, number> = {};
  done.forEach((slug) => territoriesForSlug(slug).forEach((t) => { areaDone[t] = (areaDone[t] ?? 0) + 1; }));

  const left = list
    .filter((a) => !done.has(a.slug))
    .map((a, order) => {
      const areas = territoriesForSlug(a.slug);
      const fit = fitShare(a.ageRange, ages);
      let score = fit === 0 ? -500 : fit * 40;
      if (matched.has(a.slug)) score += 60;
      if (areas.length) score -= Math.min(...areas.map((t) => areaDone[t] ?? 0)) * 10;
      if (done.size < STARTER_COUNT && STARTERS.includes(a.slug)) score += 100 - STARTERS.indexOf(a.slug) * 20;
      // Travel activities only make sense on the road; the Worldschooling filter finds them.
      if (OPT_IN_ONLY_CATEGORIES.has(a.category)) score -= 200;
      return { a, order, score, kind: a.category };
    });

  const out: T[] = [];
  const seen: Record<string, number> = {};
  while (left.length) {
    let best = 0;
    const value = (x: (typeof left)[number]) => x.score - (seen[x.kind] ?? 0) * 12;
    for (let i = 1; i < left.length; i++) {
      const d = value(left[i]) - value(left[best]);
      if (d > 0 || (d === 0 && left[i].order < left[best].order)) best = i;
    }
    const [x] = left.splice(best, 1);
    seen[x.kind] = (seen[x.kind] ?? 0) + 1;
    out.push(x.a);
  }
  return [...out, ...list.filter((a) => done.has(a.slug))];
}
