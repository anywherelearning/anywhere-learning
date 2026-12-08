/**
 * Google Search Console page x query pull (90 and 28 days), for the weekly
 * page-by-page SEO review. Uses the same OAuth token as scripts/seo-pull.ts.
 *
 * Usage:
 *   npm run seo:page-query -- "<output.json>"
 */
import { google } from 'googleapis';
import * as fs from 'node:fs';

const raw = JSON.parse(fs.readFileSync('google-oauth-credentials.json', 'utf8'));
const creds = raw.installed ?? raw.web;
const client = new google.auth.OAuth2(creds.client_id, creds.client_secret);
client.setCredentials(JSON.parse(fs.readFileSync('google-oauth-token.json', 'utf8')));
const sc = google.searchconsole({ version: 'v1', auth: client });

function fmt(d: Date) {
  return d.toISOString().slice(0, 10);
}
function win(days: number) {
  const end = new Date();
  end.setDate(end.getDate() - 2);
  const start = new Date(end);
  start.setDate(start.getDate() - days + 1);
  return { startDate: fmt(start), endDate: fmt(end) };
}

async function pull(days: number) {
  const { startDate, endDate } = win(days);
  const rows: { page: string; query: string; clicks: number; impressions: number; position: number }[] = [];
  let startRow = 0;
  for (;;) {
    const res = await sc.searchanalytics.query({
      siteUrl: 'sc-domain:anywherelearning.co',
      requestBody: { startDate, endDate, dimensions: ['page', 'query'], rowLimit: 25000, startRow },
    });
    const batch = res.data.rows ?? [];
    for (const r of batch) {
      rows.push({
        page: r.keys![0].replace('https://anywherelearning.co', '') || '/',
        query: r.keys![1],
        clicks: r.clicks ?? 0,
        impressions: r.impressions ?? 0,
        position: r.position ?? 0,
      });
    }
    if (batch.length < 25000) break;
    startRow += 25000;
  }
  return { startDate, endDate, rows };
}

(async () => {
  const dest = process.argv[2];
  if (!dest) {
    console.error('Usage: npm run seo:page-query -- "<output.json>"');
    process.exit(1);
  }
  const out = { d90: await pull(90), d28: await pull(28) };
  fs.writeFileSync(dest, JSON.stringify(out));
  console.log(`d90 rows ${out.d90.rows.length}, d28 rows ${out.d28.rows.length} -> ${dest}`);
})();
