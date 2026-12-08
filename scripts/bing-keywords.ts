/**
 * Bing keyword volumes (US, last 3 months) via the Bing Webmaster API, plus
 * site diagnostics. Bing's data is sparse: a 0 means "below Bing's threshold",
 * not "nobody searches this". Use it as a secondary signal next to Google
 * Trends and page-one checks.
 *
 * Usage:
 *   npm run bing:keywords -- "phrase one" "phrase two" ...
 *   npm run bing:keywords -- --diag      # index size, crawl errors, inbound links
 */
import * as fs from 'node:fs';

const env = fs.existsSync('.env.local') ? fs.readFileSync('.env.local', 'utf8') : '';
const key = process.env.BING_WEBMASTER_API_KEY ?? /BING_WEBMASTER_API_KEY=["']?([^"'\n]+)/.exec(env)?.[1];
if (!key) {
  console.error('BING_WEBMASTER_API_KEY not set');
  process.exit(1);
}
const site = 'https://anywherelearning.co/';

async function get(method: string, extra: Record<string, string> = {}) {
  const u = new URL(`https://ssl.bing.com/webmaster/api.svc/json/${method}`);
  u.searchParams.set('siteUrl', site);
  u.searchParams.set('apikey', key!);
  for (const [k, v] of Object.entries(extra)) u.searchParams.set(k, v);
  const r = await fetch(u);
  const t = await r.text();
  try {
    return JSON.parse(t).d;
  } catch {
    return `HTTP ${r.status} ${t.slice(0, 200)}`;
  }
}

const f = (d: Date) => d.toISOString().slice(0, 10);

(async () => {
  const args = process.argv.slice(2);
  if (args[0] === '--diag') {
    const crawl = await get('GetCrawlStats');
    if (Array.isArray(crawl) && crawl.length) {
      const last = crawl[crawl.length - 1];
      console.log(`Bing index: ${last.InIndex} pages, inbound links ${last.InLinks}, crawl errors ${last.CrawlErrors}, 4xx ${last.Code4xx}, 5xx ${last.Code5xx}, blocked by robots ${last.BlockedByRobotsTxt}`);
    } else console.log('Crawl stats:', crawl);
    return;
  }
  const end = new Date();
  const start = new Date();
  start.setMonth(start.getMonth() - 3);
  for (const q of args) {
    const d = await get('GetKeyword', { q, country: 'us', language: 'en-US', startDate: f(start), endDate: f(end) });
    const v = d && typeof d === 'object' ? `${d.Impressions} exact / ${d.BroadImpressions} broad` : 'none';
    console.log(`${q} | ${v}`);
  }
})();
