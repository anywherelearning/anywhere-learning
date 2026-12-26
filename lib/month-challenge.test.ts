import { describe, expect, it } from 'vitest';
import { activeQuest, type MonthChallengeEntry } from './month-challenge';

const e = (month: string, at: string, status: 'accepted' | 'done' = 'accepted'): MonthChallengeEntry => ({ month, title: month, at, status });
const at = (s: string) => new Date(`${s}T12:00:00`);

describe('activeQuest', () => {
  const oct = e('October', '2026-10-05T12:00:00Z');
  it('shows a challenge during its month', () => expect(activeQuest({ oct }, at('2026-10-20'))).toBe(oct));
  it('keeps it three days so families can tap done', () => {
    expect(activeQuest({ oct }, at('2026-11-03'))).toBe(oct);
    expect(activeQuest({ oct }, at('2026-11-04'))).toBeNull();
  });
  it('is gone in December, and does not come back a year later', () => {
    expect(activeQuest({ oct }, at('2026-12-25'))).toBeNull();
    expect(activeQuest({ oct }, at('2027-10-10'))).toBeNull();
  });
  it('prefers the newest and ignores finished ones', () => {
    const nov = e('November', '2026-11-01T12:00:00Z');
    expect(activeQuest({ oct, nov }, at('2026-11-02'))).toBe(nov);
    expect(activeQuest({ d: e('November', '2026-11-01T12:00:00Z', 'done') }, at('2026-11-02'))).toBeNull();
  });
});
