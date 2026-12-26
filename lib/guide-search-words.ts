/**
 * Each guide's own vocabulary for the Library search (lib/library-search.ts):
 * its goal, what you need, the subjects it covers, the skills and step titles.
 * Unique words only, so 120 guides stay small enough to send with the page.
 * Server-only: reads guides/content from disk.
 */

import { loadGuideContent } from './guide-content';
import { STOP, tokens } from './library-search';

const cache = new Map<string, string>();

function strings(v: unknown): string[] {
  if (typeof v === 'string') return [v];
  if (Array.isArray(v)) return v.flatMap(strings);
  if (v && typeof v === 'object') return Object.values(v).flatMap(strings);
  return [];
}

export async function guideSearchWords(slug: string): Promise<string> {
  const hit = cache.get(slug);
  if (hit !== undefined) return hit;
  const g = await loadGuideContent(slug);
  if (!g) return '';
  const skills = (g as { skills?: unknown }).skills;
  const text = strings([g.tagline, g.goal, g.need, g.academics, skills, g.steps?.map((s) => s.title), g.themes?.map((t) => t.title)]).join(' ');
  const out = [...new Set(tokens(text))].filter((w) => w.length > 2 && !STOP.has(w)).join(' ');
  cache.set(slug, out);
  return out;
}
