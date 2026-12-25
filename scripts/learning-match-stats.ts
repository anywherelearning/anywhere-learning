/**
 * How families use "Match what they're learning" in the planner.
 *
 *   npm run stats:learning
 *
 * Shows how many families tried it, how many came back on a second day, the
 * concepts they pick, what they add, and the requests nothing matched (the
 * best list of what to make next). Read-only.
 */

import { loadEnvConfig } from '@next/env';
loadEnvConfig(process.cwd());

import { neon } from '@neondatabase/serverless';
import type { LearningMatchStore } from '../lib/learning-match';

function tally(items: string[]) {
  const m = new Map<string, number>();
  for (const i of items) m.set(i, (m.get(i) ?? 0) + 1);
  for (const [k, n] of [...m].sort((a, b) => b[1] - a[1])) console.log(`  ${String(n).padStart(3)}  ${k}`);
  if (m.size === 0) console.log('  nothing yet');
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required. Set it in .env.local');
  const sql = neon(process.env.DATABASE_URL);
  const rows = (await sql`select data->'learningMatch' as lm from member_state where data ? 'learningMatch'`) as {
    lm: Partial<LearningMatchStore> | null;
  }[];
  const stores = rows.map((r) => ({ uses: r.lm?.uses ?? [], asks: r.lm?.asks ?? [] }));
  const users = stores.filter((s) => s.uses.length || s.asks.length);
  const days = (s: (typeof stores)[number]) => new Set([...s.uses, ...s.asks].map((u) => u.at.slice(0, 10))).size;
  const uses = users.flatMap((s) => s.uses);

  console.log(`\nFamilies who tried it: ${users.length}`);
  console.log(`Came back on another day: ${users.filter((s) => days(s) > 1).length}`);
  console.log('\nConcepts picked'); tally(uses.filter((u) => !u.slug).map((u) => u.concept));
  console.log('\nGuides added from it'); tally(uses.flatMap((u) => (u.slug ? [`${u.slug} (${u.concept})`] : [])));
  console.log('\nAsked for, no match'); tally(users.flatMap((s) => s.asks.map((a) => a.text.toLowerCase())));
}

main().catch((e) => { console.error(e); process.exit(1); });
