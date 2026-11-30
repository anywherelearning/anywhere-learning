/**
 * Builds the printable checklist data for the free idea lists, straight from
 * the web pages (lib/ideas.ts + lib/idea-list-seo.ts), so the PDF and the page
 * can never say different things.
 *
 *   npx tsx scripts/idea-list-json.ts nature-walk-ideas   # one list
 *   npx tsx scripts/idea-list-json.ts --all               # every list with art below
 *
 * Writes guides/free/lists/<slug>.json, then render with:
 *   node guides/render/render.mjs guides/free/lists/<slug>.json notes/idea-lists
 */
import fs from 'node:fs';
import path from 'node:path';
import { IDEAS_DATA } from '../lib/ideas';
import { IDEA_LIST_SEO } from '../lib/idea-list-seo';

// Watercolour art per list: one for the first page, one per section (in order).
// Files live in guides/clipart (wc/ for colour; the b&w render swaps in wc-line/).
const ART: Record<string, { cover: string; sections: string[] }> = {
  'nature-walk-ideas': {
    cover: 'wc/explorer-sun-shade.jpg',
    sections: ['wc/micro-magnifier.jpg', 'wc/signs-feather.jpg', 'wc/plants-jagged-leaf.jpg', 'wc/sound-bird.jpg', 'wc/signs-tracks.jpg'],
  },
};

// Idea categories to the library's category colours (guides/render/template.mjs ACCENTS).
const CATEGORY_ACCENT: Record<string, string> = {
  nature: 'Outdoor Learning',
  kitchen: 'Real-World Math',
  'life-skills': 'Planning & Problem-Solving',
  stem: 'Writing & Communication',
  creative: 'Creativity & Maker',
  travel: 'Worldschooling',
  'ai-digital': 'AI & Digital Literacy',
  mindset: 'Emotional & Social Skills',
};

const want = process.argv.slice(2);
const all = want.includes('--all');
const outDir = path.resolve('guides/free/lists');
fs.mkdirSync(outDir, { recursive: true });

for (const cat of IDEAS_DATA) {
  for (const list of cat.lists) {
    if (!all && !want.includes(list.slug)) continue;
    const art = ART[list.slug];
    if (!art) { console.warn(`No art set for ${list.slug}, skipped`); continue; }
    if (art.sections.length !== list.sections.length) throw new Error(`${list.slug}: ${list.sections.length} sections but ${art.sections.length} art files`);
    const seo = IDEA_LIST_SEO[list.slug];
    const ages = list.intro.match(/ages? (\d+) to (\d+)/i);
    const count = list.sections.reduce((n, s) => n + s.items.length, 0);
    const data = {
      type: 'list',
      slug: list.slug,
      title: list.title,
      tagline: list.cardExcerpt ?? '',
      count,
      ages: ages ? `Ages ${ages[1]} to ${ages[2]}` : null,
      category: CATEGORY_ACCENT[cat.slug] ?? 'default',
      categoryName: cat.name,
      avatar: 'guides/assets/amelie-portrait.jpg',
      coverArt: art.cover,
      howToUse: seo?.howToUse ?? null,
      sections: list.sections.map((s, i) => ({ name: s.name, items: s.items, art: art.sections[i] })),
    };
    fs.writeFileSync(path.join(outDir, `${list.slug}.json`), JSON.stringify(data, null, 2) + '\n');
    console.log(`wrote guides/free/lists/${list.slug}.json (${count} items, ${list.sections.length} sections)`);
  }
}
