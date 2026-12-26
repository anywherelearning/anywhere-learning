import { beforeEach, describe, expect, it, vi } from 'vitest';
import { completionLog, moveCompletion } from './completions';
import { dayOf, moveKey, timeForDay } from './record-entries';

const store = new Map<string, string>();
beforeEach(() => {
  store.clear();
  vi.stubGlobal('window', { dispatchEvent: () => true });
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) });
});

describe('timeForDay', () => {
  const now = new Date('2026-12-25T08:00:00');
  it('keeps the day the parent picked', () => expect(dayOf(timeForDay('2026-12-03', now)!)).toBe('2026-12-03'));
  it('never puts today in the future', () => expect(timeForDay('2026-12-25', now)).toBe(now.toISOString()));
  it('refuses future, empty and impossible days', () => {
    for (const d of ['2026-12-26', '', '2026-13-40', '0026-01-01']) expect(timeForDay(d, now), d).toBeNull();
  });
});

describe('moveCompletion', () => {
  const a = { slug: 'bread-lab', child: 'k1', at: '2026-12-20T10:00:00.000Z' };
  const b = { slug: 'bread-lab', child: 'k1', at: '2026-12-01T12:00:00.000Z' };
  const c = { slug: 'bread-lab', child: 'k2', at: '2026-12-20T10:00:00.000Z' };
  beforeEach(() => store.set('al_completions_v1', JSON.stringify([a, b, c])));

  it('moves one kid only and loses nothing', () => {
    moveCompletion(a.slug, a.child, a.at, '2026-12-10T12:00:00.000Z');
    expect(completionLog()).toHaveLength(3);
    expect(completionLog().find((x) => x.child === 'k2')!.at).toBe(c.at);
  });
  it('keeps two entries apart when they land on the same day', () => {
    const at = moveCompletion(a.slug, a.child, a.at, b.at)!;
    expect(at).not.toBe(b.at);
    expect(dayOf(at)).toBe(dayOf(b.at));
  });
  it('says so when the entry is gone', () => expect(moveCompletion('x', 'k1', a.at, b.at)).toBeNull());
});

it('moveKey carries a note to its new date', () => {
  expect(moveKey({ a: 'note', z: 'other' }, 'a', 'b')).toEqual({ b: 'note', z: 'other' });
});
