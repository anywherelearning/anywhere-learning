/**
 * The one-tap exit-survey choices, shared by the cancel page
 * (/account/cancel), the cancellation emails and /api/exit-reason.
 * Plain data on purpose so client components can import it without pulling
 * in the email renderer.
 */

export type ExitReasonKey = 'price' | 'time' | 'engagement' | 'ages' | 'other';

export const EXIT_REASONS: Array<{ key: ExitReasonKey; label: string }> = [
  { key: 'price', label: 'It got too expensive' },
  { key: 'time', label: 'We never found the time to use it' },
  { key: 'engagement', label: "My kids didn't take to the activities" },
  { key: 'ages', label: 'Not the right ages or stages for us' },
  { key: 'other', label: 'Something else' },
];

export const EXIT_REASON_KEYS = new Set<string>(EXIT_REASONS.map((r) => r.key));

export function exitReasonLabel(key: string | null | undefined): string | undefined {
  return EXIT_REASONS.find((r) => r.key === key)?.label;
}

/**
 * How long a reason picked on the cancel page counts as "already answered".
 * The cancellation email that follows within this window skips its survey
 * block instead of asking the same question twice.
 */
export const EXIT_REASON_FRESH_MS = 24 * 60 * 60 * 1000;
