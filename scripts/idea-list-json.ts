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
  'backyard-science-ideas': { cover: 'wc/stem-14.jpg', sections: ['wc/journal-06.jpg', 'wc/journal-29.jpg', 'wc/walk-s3.jpg'] },
  'forest-school-ideas': { cover: 'wc/walk-15.jpg', sections: ['wc/stem-01.jpg', 'wc/explorer-sit-still.jpg', 'wc/walk-49.jpg'] },
  'outdoor-survival-ideas': { cover: 'wc/move-16.jpg', sections: ['wc/frust-whistle.jpg', 'wc/stem-24.jpg', 'wc/stem-04.jpg'] },
  'seasonal-scavenger-ideas': { cover: 'wc/journal-19.jpg', sections: ['wc/journal-35.jpg', 'wc/walk-28.jpg', 'wc/walk-s5.jpg', 'wc/journal-23.jpg'] },
  'land-art-ideas': { cover: 'wc/landart-01.jpg', sections: ['wc/landart-03.jpg', 'wc/landart-13.jpg', 'wc/landart-22.jpg'] },
  'stem-ideas': { cover: 'wc/stem2-15.jpg', sections: ['wc/stem2-11.jpg', 'wc/stem-15.jpg', 'wc/stem2-17.jpg'] },
  'engineering-ideas': { cover: 'wc/stem-02.jpg', sections: ['wc/stem-23.jpg', 'wc/stem2-18.jpg', 'wc/stem2-24.jpg'] },
  'creative-ideas': { cover: 'wc/crafts-frame.jpg', sections: ['wc/builder-paintbrush.jpg', 'wc/explorer-story.jpg', 'wc/builder-tool.jpg'] },
  'travel-ideas': { cover: 'wc/on-the-road.jpg', sections: ['wc/walk-01.jpg', 'wc/researcher-photos.jpg', 'wc/explorer-trail-map.jpg'] },
  'resilience-ideas': { cover: 'wc/frust-puzzle.jpg', sections: ['wc/frust-cardhouse.jpg', 'wc/frust-balloon.jpg', 'wc/frust-hourglass.jpg'] },
  'kitchen-ideas': { cover: 'wc/home-bowl.jpg', sections: ['wc/home-measuring.jpg', 'wc/home-pizza.jpg', 'wc/home-groceries.jpg', 'wc/home-pot.jpg'] },
  'life-skills-ideas': { cover: 'wc/life-toolbox.jpg', sections: ['wc/life-piggybank.jpg', 'wc/life-keys.jpg', 'wc/home-sewing.jpg', 'wc/frust-puzzle.jpg'] },
  'chores-by-age-ideas': { cover: 'wc/home-broom.jpg', sections: ['wc/home-wateringcan.jpg', 'wc/home-laundry.jpg', 'wc/home-dishes.jpg', 'wc/home-fryingpan.jpg', 'wc/home-checklist.jpg'] },
  'kid-business-ideas': { cover: 'wc/life-lemonade.jpg', sections: ['wc/frust-cookie.jpg', 'wc/frust-coins.jpg', 'wc/life-chart.jpg'] },
  'history-ideas': { cover: 'wc/life-album.jpg', sections: ['wc/life-photos.jpg', 'wc/life-townhall.jpg', 'wc/life-recipebook.jpg'] },
  'ai-digital-ideas': { cover: 'wc/life-laptop.jpg', sections: ['wc/life-robot.jpg', 'wc/researcher-questions.jpg', 'wc/life-newspaper.jpg'] },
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
