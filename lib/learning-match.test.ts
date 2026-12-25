import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { CONCEPTS, conceptById, findConcept, matchConcept } from './learning-match';
import { getPlanActivities } from './plan-activities';

const activities = getPlanActivities();
const slugs = new Set(activities.map((a) => a.slug));
const none = { onPlan: new Set<string>(), done: new Set<string>() };

describe('learning match list', () => {
  it.each(CONCEPTS.map((c) => [c.id, c] as const))('%s has 3+ live guides, no repeats', (_id, c) => {
    const s = c.matches.map((m) => m.slug);
    expect(s.length).toBeGreaterThanOrEqual(3);
    expect(new Set(s).size).toBe(s.length);
    for (const slug of s) {
      expect(slugs.has(slug), slug).toBe(true);
      expect(existsSync(`guides/content/${slug}.json`), slug).toBe(true);
    }
  });

  it('gives a 6-year-old at least two guides for every concept', () => {
    for (const c of CONCEPTS) expect(matchConcept(c, activities, [6], none).length, c.id).toBeGreaterThanOrEqual(2);
  });

  it('puts finished guides last and hides the ones on the plan', () => {
    const c = conceptById('fractions')!;
    const [a, b] = c.matches.map((m) => m.slug);
    const r = matchConcept(c, activities, [10], { onPlan: new Set([b]), done: new Set([a]) });
    expect(r.at(-1)!.activity.slug).toBe(a);
    expect(r.at(-1)!.doneBefore).toBe(true);
    expect(r.some((p) => p.activity.slug === b)).toBe(false);
  });
});

describe('typed concepts', () => {
  it.each([
    ['long division with remainders', 'dividing'],
    ['Elapsed time', 'time'],
    ['times tables', 'multiplying'],
    ['persuasive essay!', 'persuasive'],
    ['adding fractions', 'fractions'],
  ])('%s', (text, id) => expect(findConcept(text)?.id).toBe(id));

  it.each(['phonics', 'sometimes', 'negative numbers', ''])('no match for "%s"', (t) => expect(findConcept(t)).toBeNull());
});
