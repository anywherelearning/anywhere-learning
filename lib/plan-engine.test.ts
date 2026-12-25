import { describe, it, expect } from 'vitest';
import { nextForKid, STARTERS } from './plan-engine';
import { getPlanActivities } from './plan-activities';
import { TERRITORIES } from './roadmap';
import { recommendOrder } from './recommend';
import { memberExcerpt } from './member-copy';

const activities = getPlanActivities();
const base = { age: 8, doneSlugs: new Set<string>(), passed: new Set<string>(), skips: {}, activities };

describe('first stops on the trail', () => {
  it('only uses real, quick guides', () => {
    for (const s of STARTERS) expect(activities.find((a) => a.slug === s)?.effort).toBe('Quick');
  });
  it('starts a new family on the Directions Challenge', () => {
    expect(nextForKid(base)).toMatchObject({ slug: 'directions-challenge', starter: true });
  });
  it('moves to the next starter when one is done or swapped away', () => {
    expect(nextForKid({ ...base, doneSlugs: new Set(['directions-challenge']) })?.slug).toBe(STARTERS[1]);
    expect(nextForKid({ ...base, passed: new Set(['directions-challenge']) })?.slug).toBe(STARTERS[1]);
  });
  it('leaves an area the parent skipped or turned off', () => {
    const skipped = nextForKid({ ...base, skips: { writing: 1 } });
    expect(skipped?.territorySlug).not.toBe('writing');
    const only = new Set(['math']);
    expect(nextForKid({ ...base, enabledTerritories: only })?.territorySlug).toBe('math');
  });
  it('lets a nudge win, and hands over to the rotation after three', () => {
    expect(nextForKid({ ...base, nudge: 'math' })?.territorySlug).toBe('math');
    const after = nextForKid({ ...base, doneSlugs: new Set(STARTERS) });
    expect(after?.starter).toBeUndefined();
    expect(STARTERS).not.toContain(after?.slug);
  });
  it('always has a next stop, even with every starter swapped away', () => {
    expect(nextForKid({ ...base, passed: new Set(STARTERS) })).not.toBeNull();
    expect(TERRITORIES.length).toBe(12);
  });
});

describe('Library recommended order', () => {
  const list = activities.map((a) => ({ slug: a.slug, category: a.category, ageRange: `Ages ${a.ageMin}-${a.ageMax}` }));
  const order = (ages: number[], done: string[] = [], learning: string[] = []) =>
    recommendOrder(list, { ages, done: new Set(done), learning }).map((a) => a.slug);

  it('keeps every guide exactly once', () => {
    expect([...order([8, 11], ['bread-lab'])].sort()).toEqual(list.map((a) => a.slug).sort());
  });
  it('puts finished guides last and too-old guides low', () => {
    expect(order([8], ['bread-lab']).at(-1)).toBe('bread-lab');
    expect(order([6]).indexOf('budget-challenge')).toBeGreaterThan(80);
  });
  it('brings up what they are learning', () => {
    const done = ['bread-lab', 'snack-mission', 'probability-lab'];
    const top = order([8, 11], done, ['fractions']).slice(0, 10);
    const plain = order([8, 11], done).slice(0, 10);
    expect(top).toContain('family-recipe-book');
    expect(top).not.toEqual(plain);
  });
  it('mixes categories on the first page', () => {
    const first = order([8, 11]).slice(0, 10).map((s) => list.find((a) => a.slug === s)!.category);
    expect(new Set(first).size).toBeGreaterThanOrEqual(5);
  });
});

it('drops the repeated ages from member descriptions, and nothing else', () => {
  expect(memberExcerpt('Writing activity for kids ages 6-14: write it.')).toBe('Writing activity: write it.');
  expect(activities.filter((a) => /ages \d/i.test(a.excerpt))).toEqual([]);
});
