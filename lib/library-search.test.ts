import { describe, expect, it } from 'vitest';
import { getPlanActivities } from './plan-activities';
import { guideSearchWords } from './guide-search-words';
import { buildIndex, searchLibrary } from './library-search';

const index = buildIndex(
  await Promise.all(
    getPlanActivities().map(async (a) => ({
      slug: a.slug, title: a.title, excerpt: a.excerpt, areas: a.categoryLabel, words: await guideSearchWords(a.slug), effort: a.effort,
    })),
  ),
);
const slugs = (q: string) => searchLibrary(index, q).hits.map((h) => h.slug);

describe('library search', () => {
  it('knows the everyday words parents type', () => {
    expect(slugs('cooking').slice(0, 4)).toContain('kitchen-math-challenge');
    expect(slugs('baking').slice(0, 3)).toContain('bread-lab');
    expect(slugs('rainy day')).toContain('board-game-studio');
    expect(slugs('sewing')[0]).toBe('mend-it-make-it');
  });

  it('answers a school concept with what the kid does', () => {
    const r = searchLibrary(index, 'fractions');
    expect(r.hits.length).toBeGreaterThanOrEqual(3);
    expect(r.hits[0].how).toBeTruthy();
  });

  it('matches whole words, not letters inside other words', () => {
    expect(slugs('art')).not.toContain('smart-shopper');
    expect(slugs('art')).not.toContain('training-plan');
    expect(slugs('stars')[0]).toBe('navigate-by-the-stars');
  });

  it('settles while the parent is still typing', () => {
    expect(slugs('gard')).toContain('garden-plot-planner');
  });

  it('every guide can be found by its own title', () => {
    for (const a of getPlanActivities()) expect(slugs(a.title).slice(0, 3), a.title).toContain(a.slug);
  });

  it('says when results are only close, and when there are none', () => {
    expect(searchLibrary(index, 'cooking unicorn').exact).toBe(false);
    expect(searchLibrary(index, 'unicorn').hits).toEqual([]);
  });
});
