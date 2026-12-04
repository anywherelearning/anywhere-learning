/**
 * Walkthrough videos for library guides: Amelie explaining the activity,
 * usually cut from a Basecamp replay. One line per guide; guides without a
 * video show nothing. Videos are unlisted YouTube links, played in the reader
 * through youtube-nocookie.com (allowed in the CSP frame-src).
 *
 * start/end (seconds) trim the embedded player to the guide part, so a
 * seasonal tail (like December ideas) doesn't show up in July.
 */
export type GuideVideo = {
  /** YouTube video id (the part after youtu.be/) */
  id: string;
  /** Length of the part we play, for the button label */
  minutes: number;
  start?: number;
  end?: number;
};

export const GUIDE_VIDEOS: Record<string, GuideVideo> = {
  // Basecamp, December 2026. Ends before the December ideas (9:54).
  'board-game-studio': { id: 'x1m0EQCPalc', minutes: 10, end: 593 },
};

export function guideVideo(slug: string): GuideVideo | null {
  return GUIDE_VIDEOS[slug] ?? null;
}

export function guideVideoEmbedUrl(v: GuideVideo): string {
  const p = new URLSearchParams({ autoplay: '1', rel: '0', modestbranding: '1', playsinline: '1' });
  if (v.start) p.set('start', String(v.start));
  if (v.end) p.set('end', String(v.end));
  return `https://www.youtube-nocookie.com/embed/${v.id}?${p.toString()}`;
}
