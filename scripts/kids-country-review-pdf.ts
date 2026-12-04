// Builds the free blank scorecard PDF and the 1200x630 share card for
// /ideas/kids-country-review from lib/country-reviews.ts.
//
//   npx tsx scripts/kids-country-review-pdf.ts

import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { CR_URL, CATEGORIES, CATEGORY_PROMPTS, COUNTRIES, total } from '../lib/country-reviews';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const root = process.cwd();
const work = join(root, 'notes', 'kids-country-review');
mkdirSync(work, { recursive: true });
mkdirSync(join(root, 'public', 'printables'), { recursive: true });
mkdirSync(join(root, 'public', 'ideas', 'og'), { recursive: true });

const FONTS =
  '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=DM+Sans:wght@400;500;700&family=JetBrains+Mono:wght@700&display=swap" rel="stylesheet">';

const BASE = `
*{box-sizing:border-box;margin:0;padding:0}
:root{--paper:#faf6ee;--card:#fffdf8;--ink:#32302a;--muted:#6b6152;--forest:#588157;--terra:#c4836a;--line:rgba(93,125,83,.25)}
html,body{background:var(--paper);color:var(--ink);font-family:'DM Sans',sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
h1,h2{font-family:'Bricolage Grotesque',sans-serif;letter-spacing:-.01em}
.eyebrow{font:700 10px 'JetBrains Mono',monospace;letter-spacing:.16em;text-transform:uppercase;color:var(--terra)}
`;

// Category band colors (brand category accents), cycled down the page.
const BANDS = ['#588157', '#c4836a', '#d4a373', '#6b8e6b', '#c47a8f', '#8b7355', '#588157', '#c4836a', '#d4a373', '#6b8e6b'];

const circles = (color: string) =>
  Array.from({ length: 10 }, () => `<b style="border-color:${color}"></b>`).join('');

function makeHtml(mode: 'color' | 'bw') {
  const color = mode === 'color';
  const band = (k: number) => (color ? BANDS[k] : '#444');
  const art = (name: string) => `file://${join(root, 'guides', 'clipart', color ? 'wc' : 'wc-line', name)}`;

  const block = (c: (typeof CATEGORIES)[number], k: number) => `<div class="blk" style="--band:${band(k)}">
  <div class="bh"><span class="num">${k + 1}</span><span class="cname">${c}</span><span class="sc"><span class="dots">${circles(band(k))}</span><span class="blank"><i></i> / 10</span></span></div>
  <p class="prompt">${CATEGORY_PROMPTS[c]}</p>
  <div class="ln"></div><div class="ln"></div><div class="ln"></div>
</div>`;

  const css = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:${color ? '#fdfaf3' : '#fff'};color:#2b2a27;font-family:'DM Sans',Arial,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
@page{size:Letter;margin:0}
.page{width:8.5in;height:11in;padding:.45in .55in .38in;display:flex;flex-direction:column;page-break-after:always;overflow:hidden}
.page:last-child{page-break-after:auto}
.top{display:grid;grid-template-columns:1fr 2.15in;gap:18px;margin-bottom:10px}
.titlerow{display:flex;align-items:center;gap:10px;margin-bottom:8px}
.titlerow img{width:74px;height:auto}
h1{font-family:'Bricolage Grotesque',sans-serif;font-size:31px;font-weight:800;line-height:1;color:${color ? '#3d5c3b' : '#222'}}
h1 small{display:block;font-family:'DM Sans';font-size:11.5px;font-weight:500;color:#6b6152;margin-top:4px}
.f{display:flex;align-items:flex-end;gap:6px;font-size:13px;font-weight:700;margin-top:9px}
.f span{flex:1;border-bottom:1.3px solid #666;height:26px}
.row2{display:grid;grid-template-columns:2fr 1fr;gap:14px}
.flag{border:2px dashed ${color ? '#c4836a' : '#666'};border-radius:10px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:6px;font:700 11px 'DM Sans';color:${color ? '#c4836a' : '#555'};background:${color ? '#fff' : '#fff'}}
.inst{font-size:11.5px;line-height:1.45;background:${color ? '#efe7d6' : '#fff'};border:${color ? 'none' : '1px solid #999'};border-radius:8px;padding:7px 11px;margin-bottom:9px}
.inst b{color:${color ? '#3d5c3b' : '#222'}}
.blocks{flex:1;display:flex;flex-direction:column;justify-content:space-between}
.blk{border-left:5px solid var(--band);padding:2px 0 0 10px;margin-bottom:5px}
.bh{display:flex;align-items:center;gap:8px}
.num{width:21px;height:21px;border-radius:50%;background:var(--band);color:#fff;display:grid;place-items:center;font-size:11px;font-weight:700;flex:none}
.cname{font-family:'Bricolage Grotesque',sans-serif;font-size:15.5px;font-weight:800;flex:1;color:${color ? 'var(--band)' : '#222'}}
.sc{display:flex;align-items:center;gap:9px}
.dots{display:flex;gap:3px}
.dots b{width:12px;height:12px;border-radius:50%;border:1.5px solid;background:#fff}
.blank{display:flex;align-items:flex-end;gap:4px;font-size:12px;font-weight:700}
.blank i{display:inline-block;width:30px;border-bottom:1.3px solid #666;height:15px}
.prompt{font-size:10.3px;line-height:1.35;color:#6b6152;font-style:italic;margin:2px 0 0 29px}
.ln{height:29px;border-bottom:1px solid ${color ? '#c9c0ad' : '#9a9a9a'};margin-left:29px}
.end{display:grid;grid-template-columns:1fr 1.4in;gap:18px;align-items:center;margin-top:4px}
.back{border:1.5px solid ${color ? '#d4a373' : '#888'};border-radius:10px;padding:8px 12px;font-size:13px;font-weight:700}
.back .opts{display:flex;gap:22px;margin-top:8px;font-weight:500}
.back .opts span:before{content:'';display:inline-block;width:13px;height:13px;border:1.5px solid #666;border-radius:3px;margin-right:6px;vertical-align:-2px}
.stamp{border:3px solid ${color ? '#3d5c3b' : '#222'};border-radius:50%;aspect-ratio:1;display:flex;flex-direction:column;align-items:center;justify-content:center;transform:rotate(-6deg);color:${color ? '#3d5c3b' : '#222'};background:${color ? '#fff' : '#fff'}}
.stamp small{font:800 11px 'Bricolage Grotesque';letter-spacing:.12em;text-transform:uppercase}
.stamp i{display:block;width:62px;border-bottom:1.5px solid currentColor;height:30px}
.stamp span{font:800 16px 'Bricolage Grotesque';margin-top:3px}
footer{margin-top:9px;display:flex;justify-content:space-between;font-size:9px;color:#8a8170}
footer a{color:#8a8170;text-decoration:none}
`;

  const foot = (side: string) => `<footer><span>Anywhere Learning &middot; <a href="${CR_URL}">${CR_URL.replace('https://', '')}</a></span><span>${side}</span></footer>`;

  return `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>${css}</style></head><body>
<div class="page">
<div class="top">
  <div>
    <div class="titlerow"><h1>My Country Review<small>Score it, then tell us why.</small></h1></div>
    <div class="f">Name: <span></span></div>
    <div class="row2"><div class="f">Place: <span></span></div><div class="f">Age: <span></span></div></div>
    <div class="f">Dates: <span></span></div>
  </div>
  <div class="flag">Draw the flag</div>
</div>
<p class="inst">Give each category a score out of 10 by coloring the circles (half a circle for a half point), and write the number. Then <b>explain your score</b>: start with <b>what was good</b>, then explain any points you took off. The questions can help you find examples. You can change, add or skip any category to fit your trip.</p>
<div class="blocks">${CATEGORIES.slice(0, 5).map((c, k) => block(c, k)).join('')}</div>
${foot('Page 1 of 2')}
</div>
<div class="page">
<div class="blocks">${CATEGORIES.slice(5).map((c, k) => block(c, k + 5)).join('')}
<div class="blk" style="--band:${color ? '#8b7355' : '#444'}"><div class="bh"><span class="num">&#9733;</span><span class="cname">Compare</span></div><p class="prompt">How does this place compare with the last place you reviewed, or with what you expected before you arrived? Which category surprised you most?</p><div class="ln"></div><div class="ln"></div><div class="ln"></div></div>
</div>
<div class="end">
  <div class="back">Would I come back?<div class="opts"><span>Yes!</span><span>Maybe</span><span>No way</span></div><div class="f" style="font-weight:500;font-size:12px">Because <span></span></div><div class="f"><span></span></div></div>
  <div class="stamp"><small>Total</small><i></i><span>/ 100</span></div>
</div>
${foot('Page 2 of 2')}
</div>
</body></html>`;
}

const ogHtml = `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>
${BASE}
body{width:1200px;height:630px;overflow:hidden}
.og{width:1200px;height:630px;display:grid;grid-template-columns:560px 1fr}
.left{height:630px;padding:54px 40px 48px 60px;display:flex;flex-direction:column}
.left .eyebrow{font-size:15px}
.left h1{font-size:58px;font-weight:800;line-height:1.02;margin:16px 0 0}
.scores{margin-top:auto;display:flex;flex-direction:column;gap:9px}
.scores div{display:flex;justify-content:space-between;font:700 22px 'DM Sans';border-bottom:2px solid var(--line);padding-bottom:6px}
.scores b{color:var(--terra);font-family:'Bricolage Grotesque'}
.photos{display:grid;grid-template-rows:repeat(3,202px);gap:6px;padding:6px 6px 6px 0;height:630px}
.photos img{width:100%;height:202px;object-fit:cover;border-radius:12px;display:block}
</style></head><body><div class="og">
<div class="left"><div class="eyebrow">Real reviews &middot; free scorecard</div><h1>My kids rate the countries, out of 100</h1>
<div class="scores">${COUNTRIES.map((c) => `<div><span>${c.country}</span><b>${total(c.son.scores)} &middot; ${total(c.daughter.scores)}</b></div>`).join('')}</div></div>
<div class="photos">${COUNTRIES.map((c, i) => `<img style="object-position:${['50% 22%', '50% 8%', '50% 58%'][i]}" src="file://${join(root, 'public', c.photo)}">`).join('')}</div>
</div></body></html>`;

const ogHtmlPath = join(work, 'og.html');
writeFileSync(ogHtmlPath, ogHtml);

const outputs: Record<'color' | 'bw', string> = {
  color: join(root, 'public', 'printables', 'kids-country-review-scorecard.pdf'),
  bw: join(root, 'public', 'printables', 'kids-country-review-scorecard-bw.pdf'),
};
for (const mode of ['color', 'bw'] as const) {
  const htmlPath = join(work, `scorecard-${mode}.html`);
  writeFileSync(htmlPath, makeHtml(mode));
  const rawPdf = join(work, `scorecard-${mode}-raw.pdf`);
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files', '--virtual-time-budget=6000', `--print-to-pdf=${rawPdf}`, `file://${htmlPath}`], { stdio: 'ignore' });
  execFileSync('gs', ['-sDEVICE=pdfwrite', '-dCompatibilityLevel=1.5', '-dPDFSETTINGS=/ebook', '-dNOPAUSE', '-dQUIET', '-dBATCH', `-sOutputFile=${outputs[mode]}`, rawPdf], { stdio: 'inherit' });
}
const outPdf = outputs.color;

const ogPng = join(root, 'public', 'ideas', 'og', 'kids-country-review.png');
execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--virtual-time-budget=6000', '--window-size=1200,630', `--screenshot=${ogPng}`, `file://${ogHtmlPath}`], { stdio: 'ignore' });

console.log('PDF:', outPdf);
console.log('OG :', ogPng);
