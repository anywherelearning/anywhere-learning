import { describe, it, expect } from 'vitest';
import { computeDownloadAllowance, computeTrialViewAllowance } from './activity-events';
import { DOWNLOAD_CAP_PER_WINDOW, DOWNLOAD_CAP_WINDOW_DAYS, TRIAL_DAILY_GUIDE_CAP } from './membership';

const DAY = 24 * 60 * 60 * 1000;
const now = new Date('2026-09-11T12:00:00Z');

function rows(n: number, startDaysAgo = 10) {
  return Array.from({ length: n }, (_, i) => ({
    slug: `guide-${i}`,
    firstAt: new Date(now.getTime() - (startDaysAgo - i * 0.1) * DAY),
  }));
}

describe('computeDownloadAllowance', () => {
  it('allows a fresh member with nothing downloaded', () => {
    const a = computeDownloadAllowance([], 'guide-x', now);
    expect(a.allowed).toBe(true);
    expect(a.used).toBe(0);
    expect(a.resetsAt).toBeNull();
  });

  it('allows a new guide while under the cap', () => {
    const a = computeDownloadAllowance(rows(DOWNLOAD_CAP_PER_WINDOW - 1), 'guide-new', now);
    expect(a.allowed).toBe(true);
    expect(a.used).toBe(DOWNLOAD_CAP_PER_WINDOW - 1);
  });

  it('blocks a new guide once the cap is reached', () => {
    const a = computeDownloadAllowance(rows(DOWNLOAD_CAP_PER_WINDOW), 'guide-new', now);
    expect(a.allowed).toBe(false);
    expect(a.used).toBe(DOWNLOAD_CAP_PER_WINDOW);
  });

  it('still allows re-downloading a guide already taken in the window', () => {
    const a = computeDownloadAllowance(rows(DOWNLOAD_CAP_PER_WINDOW), 'guide-0', now);
    expect(a.allowed).toBe(true);
    expect(a.alreadyDownloaded).toBe(true);
  });

  it('reports when the oldest download ages out', () => {
    const a = computeDownloadAllowance(rows(3, 10), 'guide-new', now);
    const oldest = new Date(now.getTime() - 10 * DAY);
    expect(a.resetsAt?.getTime()).toBe(oldest.getTime() + DOWNLOAD_CAP_WINDOW_DAYS * DAY);
  });

  it('applies a smaller cap when one is passed (monthly plan)', () => {
    const a = computeDownloadAllowance(rows(5), 'guide-new', now, 5);
    expect(a.allowed).toBe(false);
    expect(a.cap).toBe(5);
    expect(computeDownloadAllowance(rows(4), 'guide-new', now, 5).allowed).toBe(true);
    expect(computeDownloadAllowance(rows(5), 'guide-0', now, 5).allowed).toBe(true);
  });
});

describe('computeTrialViewAllowance', () => {
  const opened = Array.from({ length: TRIAL_DAILY_GUIDE_CAP }, (_, i) => ({
    slug: `guide-${i}`,
    firstAt: new Date(now.getTime() - (10 - i * 0.1) * 60 * 60 * 1000),
  }));

  it('lets a normal day through', () => {
    expect(computeTrialViewAllowance(opened.slice(0, 20), 'guide-new').allowed).toBe(true);
  });
  it('stops a new guide at the limit and says when it frees up', () => {
    const a = computeTrialViewAllowance(opened, 'guide-new');
    expect(a.allowed).toBe(false);
    expect(a.resetsAt?.getTime()).toBe(opened[0].firstAt.getTime() + DAY);
  });
  it('never blocks a guide already opened today, or the Skills Map', () => {
    expect(computeTrialViewAllowance(opened, 'guide-3').allowed).toBe(true);
    expect(computeTrialViewAllowance(opened, 'skills-map-phone').allowed).toBe(true);
    const withMap = [...opened.slice(1), { slug: 'skills-map-phone', firstAt: now }];
    expect(computeTrialViewAllowance(withMap, 'guide-new').allowed).toBe(true);
  });
});
