/**
 * Search for the member Library. Runs in the browser over the titles, blurbs
 * and `words` (each guide's own vocabulary, built in lib/guide-search-words.ts),
 * plus the everyday words parents type that the guides don't use themselves.
 *
 * Whole words only ("art" never finds "smart"), with light stemming so
 * cook / cooks / cooking are one word. The last word also matches as a prefix
 * once it has 4 letters, so results settle while the parent is still typing.
 */

import type { Effort } from './activity-effort';
import { findConcept } from './learning-match';

export interface SearchDoc {
  slug: string;
  title: string;
  excerpt: string;
  /** Skills Map areas + category, as words. */
  areas: string;
  /** Space-separated vocabulary of the guide itself. */
  words: string;
  effort: Effort | null;
}

export interface SearchHit {
  slug: string;
  score: number;
  /** When the search was a school concept: what the kid does with it here. */
  how?: string;
}

export interface SearchResult {
  hits: SearchHit[];
  /** False when nothing matched every word and these are the nearest ones. */
  exact: boolean;
}

export const STOP = new Set(
  'a an the and or of to in on at for with without my our your their his her it is are be do does can how what about activity activities idea ideas kid kids child children guide guides something some any learn learning fun day days'.split(' '),
);

/** Everyday words -> the words the guides use. Keys are written as typed. */
const SYNONYMS: Record<string, string> = {
  cooking: 'recipe kitchen meal bread', cook: 'recipe kitchen meal bread', baking: 'bread oven recipe', bake: 'bread oven recipe',
  food: 'recipe kitchen meal bread snack', dinner: 'meal recipe kitchen',
  lego: 'build machine', building: 'build machine fort sculpture', engineering: 'build machine design', construction: 'build fort',
  photography: 'photo camera', photos: 'camera', video: 'movie film', film: 'movie', movies: 'movie',
  art: 'sculpture craft draw paint', arts: 'sculpture craft draw paint', drawing: 'draw sketch', painting: 'paint', crafts: 'craft',
  music: 'orchestra instrument song', dancing: 'dance',
  animals: 'creature animal bird insect wildlife', bugs: 'insect', birds: 'bird', plants: 'seed garden grow', gardening: 'garden seed grow',
  outside: 'outdoor nature', outdoors: 'outdoor nature', hiking: 'trail walk nature', camping: 'campout survival',
  shopping: 'shopper store budget price', allowance: 'money savings budget', finance: 'money budget', financial: 'money budget',
  business: 'business sell customer', entrepreneur: 'business customer', job: 'business',
  sports: 'sport training', exercise: 'movement training', gym: 'movement training', pe: 'movement sport training',
  history: 'history', geography: 'map geography', maps: 'map',
  computer: 'ai digital', computers: 'ai digital', technology: 'ai digital tech', coding: 'code algorithm', programming: 'code algorithm', internet: 'online digital',
  feelings: 'feeling calm worry', emotions: 'feeling calm worry', anger: 'calm frustration', anxiety: 'worry calm', anxious: 'worry calm', angry: 'calm frustration',
  reading: 'book story read', books: 'book story', english: 'writing story', ela: 'writing story reading', spelling: 'writing edit', handwriting: 'writing letter', poetry: 'writing story',
  holiday: 'gift celebration', holidays: 'gift celebration', christmas: 'gift celebration', birthday: 'party gift',
  chores: 'swap job house', cleaning: 'house', sewing: 'mend', games: 'game', theatre: 'drama story', drama: 'drama story', acting: 'drama',
  travel: 'travel trip', vacation: 'travel trip', trip: 'travel trip', friends: 'friend kindness conflict', manners: 'kindness conversation',
  chemistry: 'science experiment', physics: 'science experiment machine', biology: 'science body seed habitat', space: 'stars', astronomy: 'stars',
  maths: 'math', arithmetic: 'math', numbers: 'math',
};

const QUICK = new Set(['quick', 'short', 'fast', 'easy', 'simple']);
/** Whole-phrase searches answered by hand: these all work indoors at home. */
const INDOOR = [
  'board-game-studio', 'household-orchestra', 'survival-base', 'rube-goldberg-machine', 'kitchen-science-lab', 'secret-code-lab',
  'two-minute-story', 'directions-challenge', 'family-debate-night', 'radio-drama-studio', 'build-a-museum', 'bread-lab',
  'kinetic-sculpture', 'mini-movie', 'imaginary-world', 'probability-lab', 'boredom-toolkit',
];
const PHRASES: [RegExp, string[]][] = [[/\b(rain|rainy|indoors?|inside|snow day|stuck at home|winter)\b/, INDOOR]];

export function stem(word: string): string {
  let w = word;
  if (w.length > 4 && w.endsWith('ies')) w = w.slice(0, -3) + 'y';
  else if (w.length > 5 && w.endsWith('ing')) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith('ed')) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1);
  if (w.length > 3 && w.endsWith('e')) w = w.slice(0, -1);
  if (w.length > 3 && /([b-df-hj-np-tv-z])\1$/.test(w)) w = w.slice(0, -1);
  return w;
}

export function tokens(text: string): string[] {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’]s\b/g, '').split(/[^a-z0-9]+/).filter(Boolean);
}

export interface SearchIndex {
  docs: { doc: SearchDoc; title: Set<string>; blurb: Set<string>; words: Set<string> }[];
}

export function buildIndex(docs: SearchDoc[]): SearchIndex {
  const set = (t: string) => new Set(tokens(t).map(stem));
  return { docs: docs.map((doc) => ({ doc, title: set(doc.title), blurb: set(`${doc.excerpt} ${doc.areas}`), words: set(doc.words) })) };
}

function has(set: Set<string>, s: string, typing: string | null): boolean {
  if (set.has(s)) return true;
  if (typing) for (const w of set) if (w.startsWith(typing)) return true;
  return false;
}

export function searchLibrary(index: SearchIndex, query: string): SearchResult {
  const raw = tokens(query);
  const asked = raw.filter((t) => !STOP.has(t));
  const typed = asked.length ? asked : raw;
  if (!typed.length) return { hits: [], exact: true };

  const concept = findConcept(query);
  const how = new Map(concept?.matches.map((m) => [m.slug, m.how]) ?? []);
  const phrase = new Set(PHRASES.filter(([re]) => re.test(query.toLowerCase())).flatMap(([, s]) => s));

  const scored = index.docs.map((d) => {
    let score = 0;
    let matched = 0;
    typed.forEach((t, i) => {
      const s = stem(t);
      const prefix = i === typed.length - 1 && t.length >= 4 ? t : null;
      let best = has(d.title, s, prefix) ? 12 : has(d.blurb, s, prefix) ? 6 : has(d.words, s, prefix) ? 2 : 0;
      for (const y of (SYNONYMS[t] ?? '').split(' ').filter(Boolean)) {
        const ys = stem(y);
        best = Math.max(best, d.title.has(ys) ? 8 : d.blurb.has(ys) ? 4 : 0);
      }
      if (QUICK.has(t) && d.doc.effort === 'Quick') best = Math.max(best, 6);
      if (best) matched++;
      score += best;
    });
    const picked = how.has(d.doc.slug) || phrase.has(d.doc.slug);
    if (picked) score += 10;
    return { slug: d.doc.slug, score, how: how.get(d.doc.slug), all: picked || matched === typed.length };
  });

  const order = (list: typeof scored) => list.sort((a, b) => b.score - a.score).map(({ slug, score, how: h }) => ({ slug, score, how: h }));
  const full = scored.filter((s) => s.all);
  if (full.length) return { hits: order(full), exact: true };
  return { hits: order(scored.filter((s) => s.score > 0)).slice(0, 10), exact: false };
}
