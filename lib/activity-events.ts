/**
 * Member activity log + download cap.
 *
 * Every viewer open and PDF download by a member or trial lands in
 * `activity_events` (fire-and-forget, never blocks the response). The download
 * cap reads the same table: a member may download DOWNLOAD_CAP_PER_WINDOW
 * distinct guides (MONTHLY_DOWNLOAD_CAP_PER_WINDOW on the monthly plan) in any
 * rolling DOWNLOAD_CAP_WINDOW_DAYS window. Viewing is
 * never capped for members (trials: TRIAL_DAILY_GUIDE_CAP different guides a
 * day), and re-downloading a guide already taken inside the window is
 * free (it does not use another slot).
 *
 * Fails OPEN: if the database is unreachable the download is allowed. A
 * member who paid should never be locked out of their library by an outage;
 * the cap exists to slow bulk grabs, not to guarantee anything.
 */

import { and, eq, gt, sql } from 'drizzle-orm';
import { db } from '@/lib/db';
import { activityEvents, users } from '@/lib/db/schema';
import { DOWNLOAD_CAP_PER_WINDOW, DOWNLOAD_CAP_WINDOW_DAYS, TRIAL_DAILY_GUIDE_CAP } from '@/lib/membership';

export type ActivityEventKind = 'view' | 'download';

export interface DownloadAllowance {
  /** Whether this download may proceed. */
  allowed: boolean;
  /** Distinct guides downloaded inside the window (before this one). */
  used: number;
  /** The cap that applied (per plan), echoed for UI copy. */
  cap: number;
  /** True when this exact guide was already downloaded inside the window
   *  (allowed regardless of the cap, uses no slot). */
  alreadyDownloaded: boolean;
  /** When the oldest download in the window ages out and a slot frees up.
   *  Null when nothing has been downloaded yet. */
  resetsAt: Date | null;
}

interface WindowRow {
  slug: string;
  firstAt: Date;
}

/**
 * Pure cap decision, separated from the DB so it can be unit-tested.
 * `rows` is one entry per distinct slug downloaded inside the window, with
 * the earliest download time for that slug.
 */
export function computeDownloadAllowance(
  rows: WindowRow[],
  slug: string,
  now: Date = new Date(),
  cap: number = DOWNLOAD_CAP_PER_WINDOW,
): DownloadAllowance {
  const used = rows.length;
  const alreadyDownloaded = rows.some((r) => r.slug === slug);
  const oldest = rows.reduce<Date | null>(
    (min, r) => (min === null || r.firstAt < min ? r.firstAt : min),
    null,
  );
  const resetsAt = oldest
    ? new Date(oldest.getTime() + DOWNLOAD_CAP_WINDOW_DAYS * 24 * 60 * 60 * 1000)
    : null;
  // Defensive: a clock skew should never produce a reset date in the past.
  const safeResetsAt = resetsAt && resetsAt < now ? now : resetsAt;
  return {
    allowed: alreadyDownloaded || used < cap,
    used,
    cap,
    alreadyDownloaded,
    resetsAt: safeResetsAt,
  };
}

function windowStart(now: Date = new Date()): Date {
  return new Date(now.getTime() - DOWNLOAD_CAP_WINDOW_DAYS * 24 * 60 * 60 * 1000);
}

/** Resolve the download allowance for an internal user id. */
export async function getDownloadAllowance(
  userId: string,
  slug: string,
  cap: number = DOWNLOAD_CAP_PER_WINDOW,
): Promise<DownloadAllowance> {
  try {
    const rows = await db
      .select({
        slug: activityEvents.slug,
        firstAt: sql<Date>`min(${activityEvents.createdAt})`.mapWith((v) => new Date(v)),
      })
      .from(activityEvents)
      .where(
        and(
          eq(activityEvents.userId, userId),
          eq(activityEvents.kind, 'download'),
          gt(activityEvents.createdAt, windowStart()),
        ),
      )
      .groupBy(activityEvents.slug);
    return computeDownloadAllowance(rows, slug, new Date(), cap);
  } catch (err) {
    console.error('[activity-events] getDownloadAllowance failed, allowing:', err);
    return {
      allowed: true,
      used: 0,
      cap,
      alreadyDownloaded: false,
      resetsAt: null,
    };
  }
}

const DAY_MS = 24 * 60 * 60 * 1000;

export interface TrialViewAllowance {
  allowed: boolean;
  /** When the oldest opening leaves the 24-hour window. */
  resetsAt: Date | null;
}

/** Pure decision for the trial's daily openings. `rows` is one entry per guide
 *  opened in the last 24 hours, with its earliest opening in that window. */
export function computeTrialViewAllowance(rows: WindowRow[], slug: string): TrialViewAllowance {
  // The Skills Map is one free reference in three formats, never counted.
  const guides = rows.filter((r) => !r.slug.startsWith('skills-map'));
  const open = slug.startsWith('skills-map') || guides.some((r) => r.slug === slug) || guides.length < TRIAL_DAILY_GUIDE_CAP;
  if (open) return { allowed: true, resetsAt: null };
  return { allowed: false, resetsAt: new Date(Math.min(...guides.map((r) => r.firstAt.getTime())) + DAY_MS) };
}

/** May this trial member open this guide now? Fails open like the download cap. */
export async function getTrialViewAllowance(userId: string, slug: string): Promise<TrialViewAllowance> {
  try {
    const rows = await db
      .select({
        slug: activityEvents.slug,
        firstAt: sql<Date>`min(${activityEvents.createdAt})`.mapWith((v) => new Date(v)),
      })
      .from(activityEvents)
      .where(
        and(
          eq(activityEvents.userId, userId),
          eq(activityEvents.kind, 'view'),
          gt(activityEvents.createdAt, new Date(Date.now() - DAY_MS)),
        ),
      )
      .groupBy(activityEvents.slug);
    return computeTrialViewAllowance(rows, slug);
  } catch (err) {
    console.error('[activity-events] getTrialViewAllowance failed, allowing:', err);
    return { allowed: true, resetsAt: null };
  }
}

/** Same as getDownloadAllowance but keyed by Clerk id (for server pages). */
export async function getDownloadAllowanceForClerkId(
  clerkId: string,
  slug = '',
  cap: number = DOWNLOAD_CAP_PER_WINDOW,
): Promise<DownloadAllowance | null> {
  try {
    const rows = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.clerkId, clerkId))
      .limit(1);
    if (!rows[0]) return null;
    return getDownloadAllowance(rows[0].id, slug, cap);
  } catch (err) {
    console.error('[activity-events] getDownloadAllowanceForClerkId failed:', err);
    return null;
  }
}

/**
 * Record a view or download. Never throws; a failure only logs.
 *
 * Callers run this inside Next's `after()` so it completes after the response
 * is sent. A bare fire-and-forget promise is NOT safe on Vercel: the function
 * can be frozen the moment the redirect goes out, and the insert never lands.
 * `after()` keeps the function alive until the callback settles.
 */
export async function logActivityEvent(input: {
  userId: string;
  slug: string;
  kind: ActivityEventKind;
  tier: 'member' | 'trial';
  ipAddress?: string | null;
}): Promise<void> {
  try {
    await db.insert(activityEvents).values({
      userId: input.userId,
      slug: input.slug,
      kind: input.kind,
      tier: input.tier,
      ipAddress: input.ipAddress ?? null,
    });
  } catch (err) {
    console.error('[activity-events] log failed:', err);
  }
}
