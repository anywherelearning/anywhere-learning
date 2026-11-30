// Builds the guide HTML from a content JSON. One template, two modes:
// 'phone' (single column, ~430px pages) and 'print' (US Letter).

import fs from 'node:fs';
import path from 'node:path';

// Local photos are inlined so the PDF never depends on the network.
const WORDMARK = `data:image/png;base64,${fs.readFileSync(path.resolve('public/email-anywhere-learning-wordmark.png')).toString('base64')}`;
const img = (src) => src.startsWith('http') ? src : `data:image/jpeg;base64,${fs.readFileSync(path.resolve(src)).toString('base64')}`;

// Card icons: Lucide line icons (ISC licence, guides/icons/LICENSE-lucide.txt),
// inlined so they take the category accent colour.
// Clipart: Microsoft Fluent Emoji (MIT, see guides/clipart/LICENSE).
// Black and white prints get colouring-page line art (guides/clipart/wc-line, made from wc/).
let LINE_ART = false;
const artFile = (file) => (LINE_ART && file.startsWith('wc/') && fs.existsSync(path.resolve('guides/clipart', 'wc-line/' + file.slice(3)))) ? 'wc-line/' + file.slice(3) : file;
const art = (file) => `<img class="bart${file.endsWith('.svg') ? '' : ' wc'}" alt="" src="data:image/${file.endsWith('.svg') ? 'svg+xml' : 'jpeg'};base64,${fs.readFileSync(path.resolve('guides/clipart', artFile(file))).toString('base64')}">`;
const icon = (name) => {
  if (!name) return '';
  const svg = fs.readFileSync(path.resolve('guides/icons', `${name}.svg`), 'utf8').replace(/<!--.*?-->/s, '');
  return `<span class="tcicon" aria-hidden="true">${svg}</span>`;
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Category accents. Add one line per category as guides move over.
// One color per category, drawn from the brand palette and never repeated,
// so members can tell categories apart at a glance. `paper` is the light
// page tint (color PDFs and phone only; black & white stays plain).
export const ACCENTS = {
  'Writing & Communication': { accent: '#4f8aa0', soft: '#e3eff2', paper: '#f1f5f4' },
  'Outdoor Learning': { accent: '#588157', soft: '#e1e9d8', paper: '#f2f5ec' },
  'Real-World Math': { accent: '#b08a35', soft: '#f2e6c2', paper: '#f8f3e6' },
  'Creativity & Maker': { accent: '#c4836a', soft: '#f4e0d6', paper: '#f9f0eb' },
  'Emotional & Social Skills': { accent: '#b6748a', soft: '#f2e1e7', paper: '#f8eff2' },
  'Entrepreneurship': { accent: '#8b7355', soft: '#ece2d6', paper: '#f6f0e8' },
  'AI & Digital Literacy': { accent: '#6f86a0', soft: '#e2e8ef', paper: '#f1f3f6' },
  'Worldschooling': { accent: '#8a8470', soft: '#e7e4d9', paper: '#f4f2ec' },
  'Planning & Problem-Solving': { accent: '#5c7b6a', soft: '#dfe8e2', paper: '#eff4f1' },
  default: { accent: '#bf7c48', soft: '#f6e9dc', paper: '#f7f2e8' },
};

const contours = (id) => `
<svg class="topo" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <g fill="none" stroke="currentColor" stroke-width="1">
    <path d="M-20 300 C 60 240, 120 330, 200 280 S 330 200, 420 250"/>
    <path d="M-20 330 C 70 270, 130 360, 210 310 S 330 235, 420 285"/>
    <path d="M-20 360 C 80 300, 140 390, 220 340 S 330 270, 420 320"/>
    <path d="M-20 80 C 50 40, 110 120, 190 90 S 320 20, 420 60"/>
    <path d="M-20 110 C 60 70, 120 150, 200 120 S 320 55, 420 95"/>
    <path d="M260 170 C 300 140, 360 160, 350 200 S 280 240, 260 210 Z"/>
    <path d="M275 175 C 305 158, 342 172, 335 198 S 290 222, 278 204 Z"/>
  </g>
</svg>`;

// Trail map: the steps as stops on a winding dotted path.
const coverTrail = (steps) => {
  const W = 340, rowH = 64, top = 30;
  const pts = steps.map((_, i) => [i % 2 ? W - 70 : 70, top + i * rowH]);
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    d += ` C ${x0} ${y0 + rowH * 0.7}, ${x1} ${y1 - rowH * 0.7}, ${x1} ${y1}`;
  }
  const H = top + (steps.length - 1) * rowH + 34;
  const stops = pts.map(([x, y], i) => {
    const right = i % 2 === 0;
    return `<g transform="translate(${x} ${y})"><rect x="-15" y="-15" width="30" height="30" rx="8" transform="rotate(-4)" class="tm-blaze"/>
      <text class="tm-n" y="5" text-anchor="middle">${i + 1}</text>
      <text class="tm-l" x="${right ? 26 : -26}" y="5" text-anchor="${right ? 'start' : 'end'}">${esc(steps[i].title)}</text></g>`;
  }).join('');
  return `<div class="cover-trail"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="The ${steps.length} steps">
    <path d="${d}" fill="none" class="tm-path"/>${stops}
    <g transform="translate(${pts[pts.length - 1][0]} ${pts[pts.length - 1][1] + 26})"><path d="M0 0 v-14 l12 4 l-12 4" class="tm-flag"/></g></svg></div>`;
};

const blaze = (n, cls = '') => `<span class="blaze ${cls}"><span>${n}</span></span>`;

const trail = (total, current) => {
  const dots = Array.from({ length: total }, (_, i) => {
    const s = i + 1 < current ? 'done' : i + 1 === current ? 'here' : '';
    return `<span class="stop ${s}">${i + 1}</span>`;
  }).join('<span class="dash"></span>');
  return `<div class="trail">${dots}</div>`;
};

const levelRow = (lv) => `
  <div class="levels">
    <div class="lv lv1"><span class="lvname">Explore</span><p>${esc(lv.explore)}</p></div>
    <div class="lv lv2"><span class="lvname">Develop</span><p>${esc(lv.develop)}</p></div>
    <div class="lv lv3"><span class="lvname">Extend</span><p>${esc(lv.extend)}</p></div>
  </div>`;

export function buildHtml(g, mode, { bonus = false, tpt = false } = {}) {
  const bw = mode === 'print-bw';
  LINE_ART = bw;
  const layout = mode === 'phone' ? 'phone' : 'print';
  const { accent, soft, paper } = ACCENTS[g.category] ?? ACCENTS.default;
  const n = (g.steps || []).length;
  // Card decks have themes instead of steps; the cover trail shows the themes.
  const coverItems = g.steps || g.themes || [];
  const foot = (label) => `<footer class="foot"><span>${esc(g.title)}</span><span>${esc(label)}</span></footer>`;

  const cover = `
<section class="pg cover">
  ${contours()}
  <div class="cover-in">
    <div class="eyebrow">${esc(g.category)}</div>
    <h1${g.title.length > 30 ? ' class="longtitle"' : ''}>${esc(g.title)}</h1>
    <p class="tagline">${esc(g.tagline)}</p>
    <div class="chips"><span>${esc(g.ages)}</span>${g.time ? `<span>${esc(g.time)}</span>` : ''}<span>${esc(g.levelsChip || 'Three levels')}</span></div>
    <div class="coverbody">
      ${coverTrail(coverItems)}
      <ol class="htrail">${coverItems.map((st, i) => `<li>${blaze(i + 1, 'sm')}<span>${esc(st.short || st.title)}</span></li>`).join('')}</ol>
      ${g.photo ? `<figure class="snap${g.photo.tall ? ' tall' : ''}"><img src="${img(g.photo.src)}" alt="${esc(g.photo.alt || g.photo.caption)}"><figcaption>${esc(g.photo.caption)}</figcaption>${g.photo.inset ? `<div class="snapin"><img src="${img(g.photo.inset.src)}" alt="${esc(g.photo.inset.alt || '')}"></div>` : ''}</figure>` : ''}
    </div>
  </div>
  <div class="brand"><img src="${WORDMARK}" alt="Anywhere Learning"></div>
</section>`;

  // The core skill in plain words, shown as one worked example: the weak
  // first try, then the fixed version with each part labelled. Replaces the
  // plain before/after example when a guide has a lesson.
  const L = g.lesson;
  const lessonBox = L ? `
  <div class="box model"><div class="label">The skill, in a minute</div>
    <p class="mlead">${esc(L.text)}</p>
    ${L.before ? `<div class="mbefore"><span class="tag">First try</span><s>${esc(L.before)}</s></div>` : ''}
    <div class="mafter"><span class="tag">After the fix</span>
      ${L.model.map((m) => `<div class="mrow"><span class="mtag">${esc(m.part)}</span><p>${esc(m.line)}</p></div>`).join('')}</div>
    ${L.modelNote ? `<p class="why">${esc(L.modelNote)}</p>` : ''}</div>` : '';

  // The generic Explore / Develop / Extend explainer lives on the website. Card
  // guides (and any guide with its own wording) define what each level means
  // for their cards, so that line still prints.
  const levelsLine = g.levelsLine && !/Pick the one that fits your kid today/.test(g.levelsLine)
    ? `<div class="levelsline"><span class="lvdots"><i class="lv1"></i><i class="lv2"></i><i class="lv3"></i></span><p>${esc(g.levelsLine)}</p></div>` : '';
  const idea = `
<section class="pg">
  <div class="eyebrow">Before you start</div>
  <h2>The idea</h2>
  <p class="lead">${esc(g.goal)}</p>
  ${g.glance ? `<div class="glance">${g.glance.map((x) => `<div><span>${esc(x.k)}</span><b>${esc(x.v)}</b></div>`).join('')}</div>` : ''}
  ${g.academics ? `<div class="box"><div class="label">What your kid learns</div>
    <dl class="skills learns">${g.academics.map((a) => `<div><dt>${esc(a.subject)}</dt><dd>${esc(a.text)}</dd></div>`).join('')}</dl></div>` : `
  <div class="ideagrid">
    <div class="box"><div class="label">What your kid will make</div>
      <ul class="ticks">${g.create.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>
    <div class="box"><div class="label">Skills your kid builds</div>
      <dl class="skills">${g.skills.map((s) => `<div><dt>${esc(s.name)}</dt><dd>${esc(s.text)}</dd></div>`).join('')}</dl></div>
  </div>`}
  ${L ? lessonBox : `  <div class="box"><div class="label">What you need</div>
    <ul class="dots">${g.need.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>`}
  ${L ? '' : levelsLine}
  ${foot('The idea')}
</section>`;

  const howto = `
<section class="pg">
  <div class="eyebrow">Your role</div>
  <h2>How to run it</h2>
  <p class="lead">${esc(g.howTo.intro)}</p>
  ${L ? `  <div class="box"><div class="label">What you need</div>
    <ul class="dots">${g.need.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>` : ''}
  ${g.howTo.plan ? `<div class="box"><div class="label">A simple plan</div>
    <dl class="plan">${g.howTo.plan.map((x) => `<div><dt>${esc(x.when)}</dt><dd>${esc(x.what)}</dd></div>`).join('')}</dl></div>` : ''}
  ${g.howTo.tips?.length ? `<div class="tips">${g.howTo.tips.map((t, i) => `
    <div class="tip"><span class="tipn">${i + 1}</span><div><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></div></div>`).join('')}
  </div>` : ''}
  ${g.fromHome ? `<div class="box home"><div class="label">From our house</div><p>${esc(g.fromHome.text)}</p>
    ${g.fromHome.quotes.map((q) => `<blockquote>${esc(q)}</blockquote>`).join('')}</div>` : ''}
  ${g.howTo.example && !L ? `
  <div class="example">
    <div class="label">${esc(g.howTo.example.title)}</div>
    <div class="ba">
      <div class="before"><span class="tag">First try</span><ol>${g.howTo.example.before.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>
      <div class="arrow" aria-hidden="true">&rarr;</div>
      <div class="after"><span class="tag">After the fix</span><ol>${g.howTo.example.after.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>
    </div>
    <p class="why">${esc(g.howTo.example.why)}</p>
  </div>` : ''}
  ${g.howTo.troubleshoot ? `<div class="trouble"><div class="label">If it's not working</div><dl>${g.howTo.troubleshoot.map((t) => `<div><dt>${esc(t.q)}</dt><dd>${esc(t.a)}</dd></div>`).join('')}</dl></div>` : ''}
  ${L ? levelsLine : ''}
  <div class="start">Let's start.</div>
  ${foot('How to run it')}
</section>`;

  // Card decks: every card numbered across the deck, 6 per printed page,
  // each tagged with its theme.
  const allCards = (g.themes || []).flatMap((th, ti) => th.cards.map((c) => ({ ...c, theme: th.title, ti })));
  const cardPages = [];
  for (let i = 0; i < allCards.length; i += 6) cardPages.push(allCards.slice(i, i + 6).map((c, k) => ({ ...c, num: i + k + 1 })));
  // Each board gets its own colour from the brand's category accents.
  const BOARD_COLORS = [['#5f8a5e', '#e6eedf'], ['#4f8aa0', '#ddecf1'], ['#c4775a', '#f6e4dc'], ['#b9824d', '#f5e8d6'], ['#8b6f8f', '#ece2ee']];
  // Choice boards: one theme per page, a grid of numbered options, no Deeper line.
  const boards = g.boardMode ? (g.themes || []).map((th, ti) => `
<section class="pg cardpg boardpg">
  <div class="board${th.extras ? ' hasx' : ''}" style="--b:${BOARD_COLORS[ti % 5][0]};--bs:${BOARD_COLORS[ti % 5][1]}">
    <div class="bhead">
      <div class="bnum">${esc(g.boardLabel || 'Board')} ${ti + 1}${th.ages ? ` &middot; ${esc(th.ages)}` : ''}</div>
      <h2>${esc(th.title)}</h2>
      <p class="boardrule">${esc(th.rule || g.boardRule)}</p>
    </div>
    <div class="boardgrid">${th.cards.map((c) => `
      <div class="btile"><span class="btick"></span>${c.art ? art(c.art) : c.swatch ? `<span class="tcicon swatch" style="background:${c.swatch}"></span>` : icon(c.icon)}<p class="tct">${esc(c.t)}</p></div>`).join('')}
    </div>
    ${th.extras ? `<div class="bextras"><div class="bxlabel">Extras</div><ul>${th.extras.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
  </div>
  ${foot(esc(th.title))}
</section>`).join('') : '';
  const cards = g.boardMode ? boards : cardPages.map((pg, pi) => `
<section class="pg cardpg${g.compactCards ? ' compact' : ''}">
  <div class="eyebrow">The cards &middot; ${pg[0].num} to ${pg[pg.length - 1].num}</div>
  <div class="cardgrid">${pg.map((c) => `
    <div class="tcard th${c.ti % 7}"><div class="tchead"><span class="tcnum">${c.num}</span><span class="tctheme">${esc(c.theme)}</span>${c.art ? art(c.art) : icon(c.icon)}</div>
      ${c.name ? `<h3 class="tcname">${esc(c.name)}</h3>` : ''}<p class="tct">${esc(c.t)}</p><p class="tcd"><b>Deeper</b> ${esc(c.d)}</p></div>`).join('')}
  </div>
  ${foot(`Cards ${pg[0].num} to ${pg[pg.length - 1].num}`)}
</section>`).join('');

  const steps = (g.steps || []).map((s, i) => `
<section class="pg step">
  <header class="stephead">
    ${blaze(i + 1)}
    <div><div class="eyebrow">Step ${i + 1} of ${n}</div><h2>${esc(s.title)}</h2></div>${s.art ? `<span class="stepart">${art(s.art)}</span>` : ''}
  </header>
  ${trail(n, i + 1)}
  <p class="why">${esc(s.why)}</p>
  <div class="role kid"><div class="rolel"><span class="who">Kid</span>What your kid does</div><p>${esc(s.kid)}</p></div>
  <div class="role you"><div class="rolel"><span class="who">You</span>What you do</div><p>${esc(s.you)}</p>
    ${s.starters ? `<div class="chips starters">${s.starters.map((x) => `<span>${esc(x)}</span>`).join('')}</div>` : ''}</div>
  <div class="tryask"><div class="rolel">Try asking</div>${s.ask.map((q) => `<p>&ldquo;${esc(q)}&rdquo;</p>`).join('')}</div>
  ${s.tip ? `<p class="tip2"><b>Tip</b>${esc(s.tip)}</p>` : ''}
  <div class="label lvlabel">Adjust the level</div>
  ${levelRow(s.levels)}
  ${foot(`Step ${i + 1}`)}
</section>`).join('');

  // Optional reference page (style cards, prompt cards): a titled grid of
  // short cards the kid flips through while working.
  const R = g.reference;
  // Printable journal pages (optional): one per season, used with any card.
  // Full journal: one page per card, after the parent cards.
  const jbox = (c) => c.split
    ? `<div class="jdraw jsplit">${c.split.map((l) => `<div><span>${esc(l)}</span></div>`).join('')}</div>`
    : `<div class="jdraw${c.mapbox ? ' jmap' : ''}"><span>${c.mapbox ? 'You are the dot. Draw each sound where it comes from.' : 'Draw it. Add labels and arrows.'}</span>${c.mapbox ? '<b class="jdot">me</b>' : ''}</div>`;
  const jlines = `<div class="jwrite">${'<i></i>'.repeat(8)}</div>`;
  const jfields = `<div class="jfields">${['Date', 'Season', 'Weather', 'Temperature'].map((f) => `<div><span>${f}</span><i></i></div>`).join('')}</div>`;
  const fullJournal = g.journalFromCards ? `
<section class="pg jcover">
  <div class="jframe">
    ${[['journal-13.jpg','tl'],['journal-04.jpg','tr'],['journal-18.jpg','bl'],['journal-34.jpg','br'],['journal-17.jpg','ml'],['journal-33.jpg','mr'],['journal-23.jpg','tm'],['journal-29.jpg','bm']].map(([f, pos]) => `<span class="jdeco ${pos}">${art('wc/' + f)}</span>`).join('')}
    <div class="jcin">
      <div class="jbrand"><img src="${WORDMARK}" alt="Anywhere Learning"></div>
      <h2><span class="jmy">My</span>Nature<br>Journal</h2>
      <div class="jseasons"><span>Fall</span><i></i><span>Winter</span><i></i><span>Spring</span><i></i><span>Summer</span></div>
      <div class="jname"><span>Name</span><i></i></div>
      <div class="jname"><span>Started on</span><i></i></div>
      <div class="jname"><span>My special place</span><i></i></div>
    </div>
  </div>
</section>` + allCards.map((c, k) => `
<section class="pg jpage" style="--b:${BOARD_COLORS[c.ti % 5][0]};--bs:${BOARD_COLORS[c.ti % 5][1]}">
  <div class="eyebrow">${esc(c.theme)} &middot; Card ${k + 1}</div>
  <div class="jhead"><div><h2>${esc(c.name)}</h2><p class="jprompt">${esc(c.jp || c.t)}</p></div>${c.art ? art(c.art) : ''}</div>
  ${jfields}${jbox(c)}${jlines}
  ${foot('Journal: ' + esc(c.name))}
</section>`).join('') : '';
  const journal = fullJournal + (g.journalPages || []).map((jp, ji) => `
<section class="pg jpage" style="--b:${BOARD_COLORS[ji % 5][0]};--bs:${BOARD_COLORS[ji % 5][1]}">
  <div class="eyebrow">Journal page &middot; ${esc(jp.season)}</div>
  <div class="jhead"><h2>${esc(jp.title || 'My nature journal')}</h2>${jp.art ? art(jp.art) : ''}</div>
  <div class="jfields">${['Date', 'Place', 'Weather', 'Card no.'].map((f) => `<div><span>${f}</span><i></i></div>`).join('')}</div>
  <div class="jdraw"><span>Draw it. Add labels and arrows.</span></div>
  ${['I notice...', 'I wonder...', 'It reminds me of...'].map((q) => `<div class="jlines"><b>${q}</b><i></i><i></i></div>`).join('')}
  ${foot('Journal page: ' + esc(jp.season))}
</section>`).join('');

  const reference = R ? `
<section class="pg refpg">
  <div class="eyebrow">${esc(R.eyebrow || 'Keep this open')}</div>
  <h2>${esc(R.title)}</h2>
  ${R.intro ? `<p class="lead">${esc(R.intro)}</p>` : ''}
  <div class="refgrid">${R.items.map((it) => `
    <div class="refcard"><h3>${esc(it.name)}</h3>${it.lines.map((l) => `<p><b>${esc(l.k)}</b> ${esc(l.v)}</p>`).join('')}${it.ask ? `<p class="refask">${esc(it.ask)}</p>` : ''}</div>`).join('')}
  </div>
  ${R.after ? `<div class="box refafter"><div class="label">${esc(R.after.label)}</div>${R.after.lines.map((l) => `<p>${esc(l)}</p>`).join('')}</div>` : ''}
  ${foot(R.title)}
</section>` : '';

  const road = g.onTheRoad?.length ? `
<section class="pg roadpg">
  ${contours()}
  <div class="eyebrow">On the road</div>
  <h2>Travelling right now?</h2>
  <p class="lead">Make it part of where you are.</p>
  <div class="roadart">${art('wc/on-the-road.jpg')}</div>
  <div class="roadcards">${g.onTheRoad.map((x, i) => `
    <div class="roadcard"><span class="roadn">${i + 1}</span><p>${esc(x)}</p></div>`).join('')}${g.backHome ? `
    <div class="roadcard home"><span class="roadn">&#8962;</span><p><b>Back home:</b> ${esc(g.backHome)}</p></div>` : ''}
  </div>
  ${foot('On the road')}
</section>` : '';

  const c = g.conclusion;
  const finish = `
<section class="pg finish">
  ${contours()}
  <div class="eyebrow">You made it</div>
  <h2>${esc(c.headline)}</h2>
  <p class="lead">${esc(c.text)}</p>
  <div class="${c.reflect ? 'split' : ''}">
    ${c.reflect ? `<div class="box"><div class="label">Reflect</div><p>${esc(c.reflect)}</p></div>` : ''}
    <div class="box"><div class="label">Celebrate</div><p>${esc(c.celebrate)}</p></div>
  </div>
  ${g.signs ? `<div class="box"><div class="label">Signs it's working</div><ul class="ticks">${g.signs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
  ${g.makeItReal ? `<div class="box real"><div class="label">Make it real</div><p>${esc(g.makeItReal)}</p></div>` : ''}
  <div class="box"><div class="label">Keep it going</div><ul class="dots">${c.extensions.map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div>
  ${!bonus && !tpt && g.done ? `<a class="donebox" href="${esc(g.done.url)}"><span class="donetick">&#10003;</span><span>${esc(g.done.text)}</span><b>${esc(g.done.label)} &rarr;</b></a>` : ''}
  ${bonus ? `<div class="cta"><p>${esc(g.cta)}</p><span class="ctaurl">${esc(g.ctaUrl)}</span></div>` : ''}
  <p class="legal">${tpt ? '&copy; Anywhere Learning Studio &middot; For one family or one classroom. Please don\'t share, resell or upload this guide.' : '&copy; Anywhere Learning &middot; For your family\'s use. Please don\'t share, resell or upload this guide. &middot; anywherelearning.co'}</p>
  ${/"art": ?"[^"]+\.svg"/.test(JSON.stringify(g)) ? `<p class="legal">Illustrations: Fluent Emoji &copy; Microsoft Corporation, MIT License.</p>` : ''}
</section>`;

  // TPT only: running it with a whole class, then thank you, terms of use and
  // a follow-the-store note. No links to the website (TPT rules).
  const K = g.classroom;
  const classroom = tpt && K ? `
<section class="pg classpg">
  ${contours()}
  <div class="eyebrow">In the classroom</div>
  <h2>Running it with a whole class</h2>
  <p class="lead">${esc(K.intro)}</p>
  <div class="classtips">${K.tips.map((t, i) => `
    <div class="tip"><span class="tipn">${i + 1}</span><div><h3>${esc(t.t)}</h3><p>${esc(t.d)}</p></div></div>`).join('')}
  </div>
  ${K.timing ? `<div class="box classtime"><div class="label">Fitting it into class time</div><p>${esc(K.timing)}</p></div>` : ''}
  ${foot('In the classroom')}
</section>` : '';
  const thanks = tpt ? tptThanks() : '';

  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(g.title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=DM+Sans:ital,wght@0,400;0,500;0,700;1,400&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
<style>${css(layout, accent, soft, bw, paper)}${tpt ? TPT_CSS : ''}</style></head>
<body class="${layout}${bw ? ' bw' : ''}">${cover}${thanks}${idea}${howto}${steps}${R?.first ? reference : ''}${cards}${journal}${R?.first ? '' : reference}${road}${classroom}${finish}</body></html>`;
}

// TPT only: thank you, terms of use and a follow-the-store note (no website links, TPT rules).
function tptThanks() {
  return `
<section class="pg thankspg">
  ${contours()}
  <div class="eyebrow">Thank you</div>
  <h2>Thank you for choosing this guide</h2>
  <div class="thanksme"><img src="${img('guides/assets/amelie-portrait.jpg')}" alt="Amelie"><p class="lead">I'm Amelie, a teacher of fifteen years and a mom of two. I write every guide for real kids doing real things, with an adult right beside them. I hope this one brings a little more meaning, and a lot more doing, to your days together.</p></div>
  <div class="box"><div class="label">Terms of use</div>
    <ul class="ticks"><li>Use it with your own children or your own students, year after year.</li><li>Print it, project it, or share it with your own students on a password-protected class platform.</li></ul>
    <ul class="crosses"><li>Please don't share it with other teachers or families. Additional licenses are available at a discount on TPT.</li><li>Please don't post it online, resell it, or claim it as your own.</li></ul></div>
  <div class="box"><div class="label">Let's stay in touch</div><p>Follow <b>Anywhere Learning Studio</b> on TPT: click the star next to the store name to hear about new guides and sales first. And if this guide worked for you, a short review helps other teachers and families find it, and earns you TPT credits for your next purchase. I read every one.</p></div>
  <p class="legal">&copy; Anywhere Learning Studio. All rights reserved.</p>
</section>`;
}

const TPT_CSS = `
.classpg .classtips{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:18px}.classpg .tip h3{font-size:16px;margin-bottom:3px}.classpg .tip p{font-size:14px;line-height:1.45}.classpg .tipn{background:var(--accent)}.classpg .lead{margin-top:6px}.classtime{margin-top:16px}.classtime .label{color:var(--accent)}
.phone .classpg .classtips{grid-template-columns:1fr}
.thanksme{display:flex;gap:18px;align-items:center;margin:8px 0 6px}.thanksme img{flex:none;width:96px;height:96px;border-radius:50%;object-fit:cover;object-position:50% 35%;border:3px solid #fff;box-shadow:0 4px 12px -6px rgba(50,40,20,.5)}
.thankspg .box{margin-top:16px}.thankspg .box p,.thankspg li{font-size:14.5px;line-height:1.5}.crosses{list-style:none;margin-top:8px}.crosses li{position:relative;padding-left:24px;margin-top:5px}.crosses li:before{content:'\\00d7';position:absolute;left:4px;top:-2px;font-weight:700;font-size:18px;color:#b05a4a}
.print .thankspg,.print .classpg{display:flex;flex-direction:column;justify-content:center}.print .thankspg > .foot,.print .classpg > .foot{position:absolute}
.print .thankspg .lead{font-size:18px;line-height:1.55}.print .thankspg .box p,.print .thankspg li{font-size:16.5px}.print .thanksme img{width:124px;height:124px}.print .thankspg .box{padding:20px 22px;margin-top:22px}.print .thankspg h2{font-size:44px}.print .classpg .tip h3{font-size:17px}.print .classpg .tip p{font-size:15px}
.bw .thanksme img{filter:grayscale(1)}.bw .crosses li:before{color:#000}.bw .classpg .tipn{background:#000!important;color:#fff!important}`;

function css(mode, accent, soft, bw, paper = '#f7f2e8') {
  return `
*{font-variant-ligatures:none !important;font-feature-settings:'liga' 0,'clig' 0 !important}
:root{--paper:${paper};--paper2:#efe7d6;--card:#fffdf8;--ink:#32302a;--muted:#6b6152;--forest:#5d7d53;--forest2:#7d9c6d;--trail:#bf7c48;--gold:#d6a24e;--accent:${accent};--soft:${soft};
--l1:#eef3e6;--l2:#dde9cf;--l3:#c7dbb3}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:var(--paper);color:var(--ink);font-family:'DM Sans',sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pg{position:relative;overflow:hidden;break-after:page;background:var(--paper)}
.pg:last-child{break-after:auto}
.topo{position:absolute;inset:0;width:100%;height:100%;color:var(--forest2);opacity:.16;pointer-events:none}
.eyebrow{font:700 11px 'JetBrains Mono',monospace;letter-spacing:.16em;text-transform:uppercase;color:var(--trail)}
h1,h2,h3{font-family:'Bricolage Grotesque',sans-serif;color:var(--ink);letter-spacing:-.01em}
h2{font-weight:800;line-height:1.05;margin:6px 0 14px}
h3{font-weight:700}
p,li,dd{line-height:1.55}
.lead{color:var(--ink)}
.label{font:700 11px 'JetBrains Mono',monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--forest);margin-bottom:8px}
.box{background:var(--card);border:1px solid rgba(93,125,83,.16);border-radius:16px;padding:16px 18px;margin-top:14px;box-shadow:0 2px 10px -6px rgba(70,55,30,.25)}
ul{list-style:none}
.ticks li,.dots li{position:relative;padding-left:26px;margin:0 0 8px}
.ticks li:before{content:'';position:absolute;left:0;top:.28em;width:16px;height:16px;border-radius:50%;background:var(--forest) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M4 8.5l2.5 2.5L12 5.5' stroke='%23fff' stroke-width='2' fill='none' stroke-linecap='round'/%3E%3C/svg%3E") center/16px no-repeat}
.dots li:before{content:'';position:absolute;left:5px;top:.55em;width:7px;height:7px;border-radius:50%;background:var(--trail)}
.blaze{display:inline-grid;place-items:center;width:var(--bz,52px);height:var(--bz,52px);flex:none;background:var(--accent);border-radius:14px;transform:rotate(-4deg);box-shadow:0 3px 0 rgba(0,0,0,.12)}
.blaze span{transform:rotate(4deg);font:800 26px 'Bricolage Grotesque';color:#fff}
.blaze.sm{width:26px;height:26px;border-radius:8px}.blaze.sm span{font-size:14px}
/* cover */
.cover{display:flex;flex-direction:column;justify-content:space-between;background:linear-gradient(170deg,var(--soft) 0%,var(--paper) 55%)}
.cover-in{position:relative;text-align:center}
.cover .chips{justify-content:center}
.cover h1{font-weight:800;line-height:.95;margin:10px 0 12px;color:var(--ink)}
.tagline{font:500 15px 'DM Sans';color:var(--muted);letter-spacing:.02em}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
.chips span{font:700 11px 'JetBrains Mono';letter-spacing:.08em;text-transform:uppercase;padding:7px 11px;border-radius:999px;background:var(--card);border:1px solid rgba(93,125,83,.25);color:var(--forest)}
.cover-trail{position:relative;margin:26px auto 0;max-width:380px}
.cover-trail svg{width:100%;height:auto;display:block;overflow:visible}
.tm-path{stroke:var(--trail);stroke-width:3;stroke-dasharray:1 9;stroke-linecap:round}
.tm-blaze{fill:var(--accent)}
.tm-n{font:800 16px 'Bricolage Grotesque';fill:#fff}
.tm-l{font:600 13.5px 'DM Sans';fill:var(--ink)}
.tm-flag{fill:var(--trail);stroke:var(--trail);stroke-width:2;stroke-linejoin:round}
.brand{position:relative;text-align:center;margin-top:28px}.brand img{height:30px;opacity:.9}
/* steps */
.stephead{display:flex;align-items:center;gap:14px}
.stephead h2{margin:2px 0 0}
.trail{display:flex;align-items:center;margin:14px 0 4px}
.stop{width:22px;height:22px;flex:none;border-radius:50%;display:grid;place-items:center;font:700 10px 'JetBrains Mono';color:var(--muted);background:var(--card);border:1.5px solid rgba(93,125,83,.3)}
.stop.done{background:var(--forest2);color:#fff;border-color:var(--forest2)}
.stop.here{background:var(--accent);color:#fff;border-color:var(--accent);transform:scale(1.2)}
.dash{flex:1;height:0;border-top:2px dotted rgba(191,124,72,.55);margin:0 3px}
.jobs{display:grid;gap:12px;margin-top:16px}
.job{border-radius:16px;padding:15px 17px;background:var(--card);border:1px solid rgba(93,125,83,.16);box-shadow:0 2px 10px -6px rgba(70,55,30,.25)}
.job.kid{border-left:5px solid var(--accent)}.job.you{border-left:5px solid var(--trail)}
.jobl{display:flex;align-items:center;gap:9px;font:700 11px 'JetBrains Mono';letter-spacing:.14em;text-transform:uppercase;margin-bottom:7px}
.who{font:700 10px 'JetBrains Mono';letter-spacing:.06em;color:#fff;padding:4px 7px;border-radius:6px}
.kid .who{background:var(--accent)}.you .who{background:var(--trail)}
.split{display:grid;gap:12px;margin-top:16px}
.note{margin-top:6px;padding:10px 12px;border-radius:10px;background:var(--paper2);font-size:.92em;color:var(--muted)}
.ask{background:var(--soft);border-radius:16px;padding:15px 17px}
.ask .label{color:var(--accent)}
.ask p{font-style:italic;margin:0 0 7px}.ask p:last-child{margin-bottom:0}
.lvlabel{margin-top:16px}
.levels{display:grid;gap:8px}
.lv,.bl{border-radius:12px;padding:11px 14px}
.lv1{background:var(--l1)}.lv2{background:var(--l2)}.lv3{background:var(--l3)}
.lvname{font:700 11px 'JetBrains Mono';letter-spacing:.12em;text-transform:uppercase;color:var(--forest)}
.lv p{margin-top:3px}
.biglevels{display:grid;gap:10px;margin-top:6px}
.bl p{margin-top:6px}.focus{color:var(--muted);font-size:.92em}
.skills{display:grid;gap:0;margin:0}.skills div{padding:8px 0;border-top:1px solid rgba(58,44,23,.12)}.skills div:first-child{border-top:0;padding-top:2px}.skills dt{font:700 1em/1.3 'DM Sans';color:var(--forest);display:block}.skills dd{display:block;margin:2px 0 0;color:var(--muted);font-size:.92em;line-height:1.4}
.model .mrow{display:grid;grid-template-columns:5.2em 1fr;gap:12px;align-items:start;padding:6px 0;border-top:1px solid rgba(58,44,23,.12)}.model .label+.mrow{border-top:0;padding-top:4px}
.mtag{font:700 .72em/1.2 'JetBrains Mono',monospace;letter-spacing:.06em;text-transform:uppercase;color:#fff;background:var(--accent);border-radius:6px;padding:5px 6px;text-align:center}
.mrow p{margin:0}.model .why{margin-top:10px}
.mlead{margin:2px 0 10px}.mbefore{display:flex;gap:10px;align-items:baseline;padding:8px 12px;border-radius:10px;background:#f6e3df;margin-bottom:8px}.mbefore s{color:#9a5b4c;text-decoration-color:rgba(154,91,76,.6)}
.mafter{padding:8px 12px 2px;border-radius:10px;background:#e3ead9}.mafter .tag{display:block;margin-bottom:2px}.mafter .mrow:first-of-type{border-top:0}
.mbefore .tag,.mafter .tag{font:700 .7em 'JetBrains Mono',monospace;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap}
.acad{display:grid;gap:0;margin:0}.acad div{padding:8px 0;border-top:1px solid rgba(58,44,23,.12)}.acad div:first-child{border-top:0;padding-top:2px}
.acad dt{font:700 1em/1.3 'DM Sans';color:var(--accent)}.acad dd{margin:2px 0 0;line-height:1.45}
.box.real{border-left:4px solid var(--trail)}
.roadpg .eyebrow{color:#3d6f82}.roadpg h2{margin:4px 0 4px}.roadpg .lead{margin:0;font-size:1.25em;color:#5a5a52}.roadart{margin:14px -10px 20px}.roadart .bart.wc{width:100%;height:auto;aspect-ratio:2/1;object-fit:cover;-webkit-mask-image:linear-gradient(to right,transparent,#000 7%,#000 93%,transparent),linear-gradient(to bottom,transparent,#000 9%,#000 91%,transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(to right,transparent,#000 7%,#000 93%,transparent),linear-gradient(to bottom,transparent,#000 9%,#000 91%,transparent);mask-composite:intersect}.phone .roadcards{grid-template-columns:1fr;gap:14px}.phone .roadcard{padding:18px 18px 20px}.phone .roadart{margin:10px -6px 16px}.bw .roadart .bart.wc{filter:grayscale(1) contrast(1.05);opacity:.75}.pg.roadpg{justify-content:flex-start!important}.roadart,.roadcards{position:relative;z-index:2}.roadcards{display:grid;grid-template-columns:1fr 1fr;gap:18px}.roadcard{display:flex;gap:14px;align-items:flex-start;background:#eef4f5;border-radius:18px;padding:22px 22px 24px;border-top:5px solid #4f8aa0}.roadcard p{margin:0;font-size:1.12em;line-height:1.5;padding-top:3px}.roadcard.home{background:#f8efe3;border-top-color:#c48a4f}.roadcard.home .roadn{background:#c48a4f}.roadn{flex:none;font:800 1.05em 'Bricolage Grotesque';color:#fff;background:#4f8aa0;border-radius:50%;width:32px;height:32px;display:grid;place-items:center}.bw .roadcard{background:#fff!important;border:1.5px solid #000!important}.bw .mbefore{background:#ececec!important}.bw .mbefore s{color:#333;text-decoration-color:#555}.bw .mafter{background:#f5f5f5!important;border:1px solid #000}.bw .roadn{background:#000!important}
.cardgrid{display:grid;gap:10px;margin-top:8px}
.tcard{background:#fff;border:1.5px dashed rgba(58,44,23,.28);border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:6px}
.tchead{display:flex;align-items:center;gap:8px}.tcnum{font:800 1.05em 'Bricolage Grotesque';color:#fff;background:var(--accent);border-radius:8px;min-width:30px;height:28px;display:grid;place-items:center;padding:0 6px}
.tctheme{font:700 .68em 'JetBrains Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
.tct{margin:0;font:600 1.02em/1.35 'DM Sans';color:var(--ink)}.tcicon{margin-left:auto;width:50px;height:50px;border-radius:50%;background:var(--soft);color:var(--accent);display:grid;place-items:center;flex:none;margin-top:-2px}.tcicon svg{width:30px;height:30px;stroke-width:1.6}
.tcname{margin:0;font:800 1.15em/1.2 'Bricolage Grotesque';color:var(--ink)}.tcname+.tct{font-weight:400}
.board{position:relative;background:#fff;border:3px solid var(--b);border-radius:26px;text-align:center;box-shadow:0 10px 24px rgba(58,44,23,.12);overflow:visible}
.board::before{content:'';position:absolute;top:-14px;left:50%;width:1.5in;height:28px;margin-left:-.75in;background:rgba(214,162,78,.55);transform:rotate(-2deg);border-radius:3px}
.bhead{background:var(--b);color:#fff;border-radius:22px 22px 0 0;padding:22px 18px 16px;background-image:radial-gradient(circle at 12% 30%,rgba(255,255,255,.14) 0 34px,transparent 35px),radial-gradient(circle at 90% 80%,rgba(255,255,255,.1) 0 46px,transparent 47px)}
.bnum{font:700 .74em 'JetBrains Mono',monospace;letter-spacing:.14em;text-transform:uppercase;opacity:.9}
.bhead h2{color:#fff;margin:4px 0 6px}
.boardrule{margin:0;font-weight:600;color:#fff;opacity:.95}
.boardgrid{display:grid;grid-template-columns:1fr 1fr;gap:0;margin:0;padding:14px;background:#fff;border-radius:0 0 22px 22px}
.btile{position:relative;background:#fff;border:1.5px solid var(--bs);padding:12px 10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center}
.btile:nth-child(odd){background:var(--bs)}
.btile .tct{font-weight:600;color:var(--ink)}
.btile .tcicon{margin:0;width:44px;height:44px;background:var(--b);color:#fff;box-shadow:0 0 0 4px #fff}
.btile .tcicon svg{width:24px;height:24px;stroke-width:1.9}
.tchead .bart{margin-left:auto;margin-top:-6px;margin-bottom:-6px}.cardpg .tchead .bart.wc{width:82px;height:82px;margin-top:-14px;margin-bottom:-14px}
.jpage .eyebrow{color:var(--b)}.jhead{display:flex;align-items:center;justify-content:space-between}.jhead h2{margin:0}.jhead .bart.wc{width:84px;height:84px}
.jfields{display:grid;grid-template-columns:1fr 1fr;gap:10px 22px;margin:14px 0 16px}.jfields div{display:flex;align-items:flex-end;gap:8px}.jfields span{font:700 .78em 'JetBrains Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:var(--b);white-space:nowrap}.jfields i{flex:1;border-bottom:1.5px solid rgba(58,44,23,.35);height:1.3em}
.jdraw{position:relative;height:3.9in;border:2.5px solid var(--b);border-radius:18px;background:#fff;margin-bottom:16px}.jdraw span{position:absolute;top:10px;left:14px;font-size:.85em;color:var(--muted)}
.jlines{margin-top:10px}.jlines b{display:block;font:700 1.05em 'DM Sans';color:var(--b);margin-bottom:2px}.jlines i{display:block;border-bottom:1.5px solid rgba(58,44,23,.3);height:1.9em}
.jhead .jprompt{margin:4px 0 0;font-size:1.05em;line-height:1.4;max-width:5.4in}.jhead{align-items:flex-start;gap:16px}
.jsplit{display:grid;grid-template-columns:1fr 1fr}.jsplit div{position:relative}.jsplit div+div{border-left:2px dashed var(--b)}.jsplit span{position:absolute;top:10px;left:14px;font:700 .8em 'JetBrains Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:var(--b)}
.jmap .jdot{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:46px;height:46px;border-radius:50%;background:var(--b);color:#fff;display:grid;place-items:center;font:700 .8em 'DM Sans'}
.jcover{display:flex;align-items:center;justify-content:center;padding:.55in!important}
.jframe{position:relative;width:100%;height:100%;border:3px solid #d4a373;outline:1.5px solid #d4a373;outline-offset:8px;border-radius:6px;display:flex;align-items:center;justify-content:center;background:transparent}
.jdeco{position:absolute}.jdeco .bart.wc{width:150px;height:150px}.jdeco.tl{top:-46px;left:-40px}.jdeco.tr{top:-52px;right:-36px}.jdeco.bl{bottom:-42px;left:-38px}.jdeco.br{bottom:-46px;right:-34px}
.jdeco.ml{top:42%;left:-52px}.jdeco.mr{top:40%;right:-50px}.jdeco.tm{top:-48px;left:50%;margin-left:-55px}.jdeco.bm{bottom:-44px;left:50%;margin-left:-50px}.jdeco.ml .bart.wc,.jdeco.mr .bart.wc,.jdeco.tm .bart.wc,.jdeco.bm .bart.wc{width:110px;height:110px}
.jcin{text-align:center;width:72%}.jbrand img{height:34px;opacity:.9}.jmy{display:block;font:700 .42em/1 'Bricolage Grotesque';letter-spacing:.3em;text-transform:uppercase;color:#d4a373;margin-bottom:10px}
.jcin h2{font:800 6.6em/0.92 'Bricolage Grotesque';color:#588157;margin:40px 0 22px;letter-spacing:-.01em}
.jseasons{display:flex;align-items:center;justify-content:center;gap:10px;margin:0 0 56px;font:700 .85em 'JetBrains Mono',monospace;letter-spacing:.14em;text-transform:uppercase;color:#8b7355}.jseasons i{width:6px;height:6px;border-radius:50%;background:#d4a373}
.jcin .jname{display:flex;align-items:flex-end;gap:10px;width:100%;margin:0 0 30px}.jcin .jname span{white-space:nowrap;font:600 1.05em 'DM Sans';color:#3d5c3b}.jcin .jname i{flex:1;border-bottom:1.5px solid #d4a373;height:1.3em}
.jpage .jdraw{height:3.55in}.jwrite i{display:block;border-bottom:1.5px solid rgba(58,44,23,.3);height:2.05em}
.stepart{margin-left:auto;flex:none}.stepart .bart.wc{width:118px;height:118px;margin:-22px 0 -30px}
.bextras{margin:0 14px 14px;background:var(--bs);border-radius:14px;padding:12px 16px;text-align:left}.bxlabel{font:700 .74em 'JetBrains Mono',monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--b);margin-bottom:4px}.bextras ul{margin:0;padding-left:18px}.bextras li{margin:3px 0;line-height:1.4}.board.hasx .boardgrid{padding-bottom:10px}.btile .tcicon.swatch{border:2px solid rgba(58,44,23,.18)}
.bart{width:48px;height:48px;display:block;filter:drop-shadow(0 2px 2px rgba(58,44,23,.15))}.bart.wc{filter:none;mix-blend-mode:multiply;width:64px;height:64px}.boardpg .bart.wc{width:62px;height:62px}.boardpg .bart{width:52px;height:52px}.btile .tcicon.swatch{width:50px;height:50px}
.btick{position:absolute;top:9px;right:9px;width:16px;height:16px;border:2px solid var(--b);border-radius:50%;background:#fff;opacity:.75}
.tcd{margin:auto 0 0;font-size:.86em;line-height:1.35;color:var(--muted)}.tcd b{color:var(--accent);margin-right:4px}
.refgrid{display:grid;gap:10px;margin-top:6px}.refcard{background:var(--card);border:1px solid rgba(58,44,23,.12);border-top:4px solid var(--accent);border-radius:12px;padding:11px 13px}
.refcard h3{font:800 1.02em 'Bricolage Grotesque';margin:0 0 5px;color:var(--ink)}.refcard p{margin:3px 0 0;font-size:.9em;line-height:1.4}.refcard b{color:var(--accent);font-weight:700}
.refcard .refask{margin-top:7px;padding-top:6px;border-top:1px dashed rgba(58,44,23,.2);font-style:italic}.refafter{margin-top:12px}.refafter p{margin:4px 0 0}
/* Print: render.mjs grows --rs until the toolkit page is full, so the cards
   fill the page instead of sitting in a band with empty space around them. */
.refpg .refgrid{gap:calc(var(--rs,1) * 10px)}.refpg .refcard{padding:calc(var(--rs,1) * 11px) 13px}
.refpg .refcard h3{margin-bottom:calc(var(--rs,1) * 5px)}.refpg .refcard p{margin-top:calc(var(--rs,1) * 3px);line-height:calc(1.4 + (var(--rs,1) - 1) * .25)}
.refpg .refcard .refask{margin-top:calc(var(--rs,1) * 7px);padding-top:calc(var(--rs,1) * 6px)}.refpg .refafter p{margin-top:calc(var(--rs,1) * 4px)}
.plan{display:grid;gap:0;margin:0}.plan div{display:grid;grid-template-columns:7.5em 1fr;gap:12px;padding:6px 0;border-top:1px solid rgba(58,44,23,.12)}.plan div:first-child{border-top:0;padding-top:2px}
.plan dt{font:700 .95em/1.35 'DM Sans';color:var(--trail)}.plan dd{margin:0;line-height:1.4}
.box.home{background:#fbf3e4}.box.home p{margin:0 0 8px}.box.home blockquote{margin:6px 0 0;padding:4px 0 4px 12px;border-left:3px solid var(--gold);font-style:italic;line-height:1.45}
.ideagrid{display:grid;gap:0}
.levelsline{display:flex;gap:12px;align-items:center;margin-top:16px;padding:12px 16px;border-radius:14px;border:1.5px dashed rgba(93,125,83,.35)}
.lvdots{display:flex;gap:4px;flex:none}.lvdots i{width:12px;height:22px;border-radius:4px;display:block}
.tips{display:grid;gap:12px;margin-top:6px}
.tip{display:flex;gap:14px;background:var(--card);border:1px solid rgba(93,125,83,.16);border-radius:16px;padding:15px 17px}
.tipn{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--trail);color:#fff;font:800 15px 'Bricolage Grotesque'}
.tip h3{font-size:1.02em;margin-bottom:3px}
.example{margin-top:16px;background:var(--card);border:1px solid rgba(93,125,83,.16);border-radius:16px;padding:16px 18px}
.ba{display:grid;gap:10px;align-items:center}
.before,.after{border-radius:12px;padding:12px 14px}
.before{background:#f6e3df}.after{background:var(--l2)}
.tag{font:700 11px 'JetBrains Mono';letter-spacing:.12em;text-transform:uppercase}
.before .tag{color:#b5533c}.after .tag{color:var(--forest)}
.ba ol{margin:6px 0 0 18px}.ba li{margin:0 0 3px}
.before li{text-decoration:line-through;text-decoration-color:rgba(181,83,60,.5);text-decoration-thickness:2px}
.arrow{font:800 24px 'Bricolage Grotesque';color:var(--trail);text-align:center;transform:rotate(90deg)}
.why{margin-top:10px;color:var(--muted);font-size:.95em}
.starters{margin-top:16px}.starters .chips{margin-top:0}
.glance{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px}
.glance div{background:var(--card);border:1px solid rgba(93,125,83,.16);border-radius:12px;padding:10px 12px}
.glance span{display:block;font:700 10.5px 'JetBrains Mono';letter-spacing:.12em;text-transform:uppercase;color:var(--trail)}
.glance b{display:block;margin-top:3px;font-weight:700;line-height:1.3}
.side{display:grid;gap:12px;align-content:start}
.say{position:relative;background:var(--card);border:1.5px solid var(--trail);border-radius:16px 16px 16px 4px;padding:12px 16px}
.saylab{font:700 10.5px 'JetBrains Mono';letter-spacing:.12em;text-transform:uppercase;color:var(--trail)}
.say p{margin-top:4px;font-weight:600}
.photo{margin-top:16px;display:grid;gap:8px}
.photo img{width:100%;border-radius:14px;display:block;object-fit:cover}
.photo figcaption{font-size:.9em;color:var(--muted);font-style:italic}
.trouble{margin-top:16px;background:var(--card);border:1px solid rgba(93,125,83,.16);border-radius:16px;padding:14px 18px}
.trouble dl{display:grid;gap:8px}.trouble dt{font-weight:700;color:var(--ink)}.trouble dd{color:var(--muted)}
.donebox{position:relative;display:flex;flex-wrap:wrap;align-items:center;gap:10px 12px;margin-top:16px;padding:14px 18px;border-radius:16px;background:var(--card);border:2px solid var(--forest);color:var(--ink);text-decoration:none}
.donetick{width:28px;height:28px;border-radius:50%;background:var(--forest);color:#fff;display:grid;place-items:center;font-weight:800;flex:none}
.donebox span:nth-child(2){flex:1;min-width:200px}.donebox b{color:var(--forest);font-family:'JetBrains Mono';font-size:.85em;letter-spacing:.06em}
.why{margin:.9em 0 .25em;font-size:1.08em;font-weight:500;color:var(--muted)}
.role{margin-top:.95em;padding:14px 18px 15px;border-radius:16px;background:var(--card);border:1px solid rgba(93,125,83,.16);box-shadow:0 2px 10px -6px rgba(70,55,30,.25)}
.role.kid{border-left:5px solid var(--accent)}.role.you{border-left:5px solid var(--trail)}
.rolel{display:flex;align-items:center;gap:9px;font:700 11.5px 'JetBrains Mono';letter-spacing:.14em;text-transform:uppercase;margin-bottom:6px}
.role .starters{margin-top:10px}
.tryask{margin-top:.95em;padding:14px 18px;border-radius:16px;background:var(--soft)}
.tryask .rolel{color:var(--accent)}
.tryask p{font-style:italic;margin:0 0 5px}.tryask p:last-child{margin:0}
.tip2{margin-top:.95em;padding:0 4px;color:var(--ink)}
.tip2 b{font:700 11.5px 'JetBrains Mono';letter-spacing:.14em;text-transform:uppercase;color:var(--trail);margin-right:10px}
.coverbody{position:relative}
.htrail{display:none}
.snap{position:relative;background:#fff;padding:10px 10px 12px;border-radius:4px;box-shadow:0 10px 26px -10px rgba(50,40,20,.45);transform:rotate(3deg);margin:22px auto 0;max-width:330px}
.snap:before{content:'';position:absolute;top:-10px;left:50%;width:90px;height:22px;margin-left:-45px;background:rgba(214,162,78,.55);transform:rotate(-3deg)}
.snap img{display:block;width:100%;border-radius:2px}
.snap figcaption{margin-top:8px;font-size:12.5px;line-height:1.35;color:var(--muted);text-align:center}
.snapin{position:absolute;right:-16px;bottom:74px;width:34%;background:#fff;padding:5px 5px 7px;border-radius:3px;box-shadow:0 8px 18px -6px rgba(50,40,20,.5);transform:rotate(-6deg)}.snapin img{display:block;width:100%;border-radius:2px}
.start{margin:20px 0 14px;font:800 30px 'Bricolage Grotesque';color:var(--trail);transform:rotate(-2deg)}
.finish h2{font-size:28px;text-wrap:balance}
.finish .lead{position:relative}
.cta{position:relative;margin-top:16px;background:var(--forest);color:#fff;border-radius:16px;padding:18px 20px}
.cta p{font-weight:500}.ctaurl{display:inline-block;margin-top:8px;font:700 13px 'JetBrains Mono';color:var(--gold)}
.legal{position:relative;margin-top:14px;font-size:11px;color:var(--muted);text-align:center}
.box,.job,.role,.tip,.ss,.example,.trouble,.glance div,.role,.tryask{box-shadow:none!important}
.foot{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-between;font:500 10px 'JetBrains Mono';letter-spacing:.1em;text-transform:uppercase;color:var(--muted);opacity:.8}
${mode === 'phone' ? phoneCss() : printCss()}
${bw ? bwCss() : ''}`;
}

function phoneCss() {
  return `

body{font-size:17px}
.pg{width:430px;padding:28px 22px 46px}
.foot{padding:0 22px 16px}
h2{font-size:30px}
.cover h1{font-size:54px}
.cover h1.longtitle{font-size:44px}

`;
}

function printCss() {
  return `
@page{size:letter;margin:0}
body{font-size:14.5px}
.pg{width:8.5in;height:11in;padding:.5in .65in .62in}
.foot{padding:0 .65in .35in}
h2{font-size:40px}
:root{--bz:60px}
.blaze span{font-size:30px}
.job,.ask,.box,.tip,.say{padding:13px 16px}
.lv{padding:11px 14px}
.jobs,.split{margin-top:12px}
.trail{margin:10px 0 2px}
.lvlabel{margin-top:12px}
.cover h1{font-size:84px}
.cover h1.longtitle{font-size:68px}

.cover-in{flex:1;display:flex;flex-direction:column;text-align:center;max-width:none}
.cover .chips{justify-content:center}
.coverbody{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;gap:.3in;margin-top:.15in}
.cover-trail{display:none}
.snap{order:1;width:5.4in;max-width:none;margin:0 auto;padding:14px 14px 16px;transform:rotate(1.5deg)}
.snap figcaption{font-size:14px;margin-top:10px}
.snap.tall{width:3.3in}
.snapin{position:absolute;right:-1.55in;bottom:.55in;width:1.75in;background:#fff;padding:7px 7px 9px;border-radius:3px;box-shadow:0 10px 22px -8px rgba(50,40,20,.5);transform:rotate(-6deg)}.snapin img{display:block;width:100%;border-radius:2px}
.htrail{order:2;display:flex;justify-content:space-between;list-style:none;position:relative;padding:0 .1in}
.htrail:before{content:'';position:absolute;left:.5in;right:.5in;top:19px;border-top:3px dotted var(--trail)}
.htrail .blaze.sm{width:40px;height:40px;border-radius:11px}.htrail .blaze.sm span{font-size:21px}
.htrail li{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px;width:1.35in;text-align:center;font:600 15.5px/1.3 'DM Sans'}
.cover-trail{max-width:none;margin-top:0}
.tm-l{font-size:12.5px}
.jobs{grid-template-columns:1fr 1fr}
.split{grid-template-columns:1.25fr 1fr}
.levels{grid-template-columns:repeat(3,1fr)}
.biglevels{grid-template-columns:repeat(3,1fr)}
.tips{grid-template-columns:1fr 1fr}
.finish .split{grid-template-columns:1fr 1fr}
.eyebrow,.label,.jobl,.lvname{font-size:13px}
.who{font-size:12px}
.stop{width:28px;height:28px;font-size:12px}
.foot{font-size:11px}

.ideagrid{grid-template-columns:1fr 1fr;gap:14px}
.tips{grid-template-columns:repeat(auto-fit,minmax(0,1fr))}
.learns{grid-template-columns:1fr 1fr;column-gap:28px}
.refgrid{grid-template-columns:1fr 1fr}
.cardgrid{grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:16px}
.pg.cardpg{justify-content:flex-start;padding-top:.55in}.cardpg .cardgrid{height:9.15in;grid-template-rows:repeat(3,1fr);grid-auto-rows:auto}
.cardpg .tcard{padding:20px 22px}.cardpg .tct{font-size:1.32em;line-height:1.4}.cardpg .tcname{font-size:1.3em}.cardpg .tcd{font-size:1.05em}.cardpg .tctheme{font-size:.78em}
.boardpg .board{margin-top:14px}.boardpg .bhead{padding:26px 26px 20px}.boardpg .bhead h2{font-size:2.6em}.boardpg .boardrule{font-size:1.08em}.boardpg .boardgrid{grid-template-columns:repeat(3,1fr);grid-template-rows:none;grid-auto-rows:1fr;min-height:6.5in;padding:18px}.boardpg .btile{padding:10px 14px;gap:6px}.boardpg .btile:nth-child(odd){background:#fff}.boardpg .btile:nth-child(even){background:var(--bs)}.boardpg .btile:nth-child(3n+1){border-radius:0}.boardpg .btile:nth-child(1){border-top-left-radius:14px}.boardpg .btile:nth-child(3){border-top-right-radius:14px}.boardpg .btile:nth-child(10){border-bottom-left-radius:14px}.boardpg .btile:nth-child(12){border-bottom-right-radius:14px}.boardpg .tct{font-size:1.13em;line-height:1.36}.boardpg .board.hasx .boardgrid{min-height:4.8in}.boardpg .board.hasx .btile{padding:8px 12px}.boardpg .board.hasx .bextras li{margin:1px 0}.boardpg .board.hasx .bhead{padding:22px 26px 16px}.boardpg .bextras{margin:0 18px 18px;font-size:1.02em}
.cardpg .tcard{justify-content:space-evenly}.cardpg .tcard .tcd{margin:0}.bart.wc{-webkit-mask-image:radial-gradient(circle at center,#000 58%,transparent 71%);mask-image:radial-gradient(circle at center,#000 58%,transparent 71%)}
.cardpg.compact .tct{font-size:1.2em;line-height:1.36}.cardpg.compact .tcd{font-size:.98em}.cardpg.compact .tcard{padding:16px 20px;gap:8px}
.tcard{padding:18px 20px;gap:10px}.tchead{margin-bottom:4px}.tct{font-size:1.25em;line-height:1.42}.tcd{font-size:.95em}.learns div:nth-child(2){border-top:0;padding-top:2px}
.tips:has(.tip:nth-child(2):last-child) .tip{flex-direction:row;gap:12px}
.trouble dl{grid-template-columns:1fr 1fr;gap:10px 18px}
.photo{margin-top:0}
.photo img{height:1in;object-fit:cover}
.photo figcaption{font-size:.82em}
.starters{margin-top:12px}
.tip{flex-direction:column;gap:6px;padding:14px 16px}
.tip h3{font-size:.98em}
.ba{grid-template-columns:1fr auto 1fr}
.arrow{transform:none}
.start{display:none}
.note{padding:8px 11px}
.ticks li{margin-bottom:6px}
.pg > :is(.lead,.why,.role,.tryask,.tip2,.lvlabel,.box,.ideagrid,.levelsline,.tips,.example,.trouble,.cta,.donebox,.legal){margin-top:calc(var(--sp,1) * 13px)}
.pg > .ideagrid > .box{margin-top:0}
.trail{margin-top:calc(var(--sp,1) * 10px)}
.pg:not(.cover){padding-top:.7in;padding-bottom:.8in;display:flex;flex-direction:column;justify-content:center}
.pg:not(.cover) > *{flex:none}
.pg:not(.cover) .foot{padding-bottom:.4in}`;
}

// Ink-saving black and white: no filled backgrounds, outlines and black text.
function bwCss() {
  return `
:root{--paper:#fff;--paper2:#fff;--card:#fff;--ink:#000;--muted:#333;--forest:#000;--forest2:#555;--trail:#000;--gold:#000;--accent:#000;--soft:#fff;--l1:#fff;--l2:#fff;--l3:#fff}
html,body,.pg{background:#fff!important}
.topo,.cover-trail .tm-flag{display:none}
.cover{background:#fff}
.box,.job,.tip,.ask,.lv,.bl,.note{box-shadow:none!important;border:1.5px solid #000!important;background:#fff!important}
.job.kid,.job.you{border-left-width:5px!important}
.lv2{border-style:dashed!important}.lv3{border-width:2.5px!important}
.levelsline{border-color:#000}
.lvdots i{border:1.5px solid #000;background:#fff!important}.lvdots .lv3{background:#000!important}
.blaze{background:#fff;border:2.5px solid #000;box-shadow:none}.blaze span{color:#000}
.tm-blaze{fill:#fff;stroke:#000;stroke-width:2}.htrail:before{border-top-color:#000}.tm-n{fill:#000}.tm-path{stroke:#000}
.who{background:#fff!important;color:#000!important;border:1.5px solid #000}
.stop{border-color:#000;color:#000}.stop.done{background:#bbb;color:#000;border-color:#000}.stop.here{background:#000;color:#fff;border-color:#000}
.dash{border-top-color:#000}
.ticks li:before{background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M4 8.5l2.5 2.5L12 5.5' stroke='%23000' stroke-width='2' fill='none' stroke-linecap='round'/%3E%3C/svg%3E") center/16px no-repeat;border:1.5px solid #000}
.dots li:before{background:#000}
.tipn{background:#fff;color:#000;border:2px solid #000}
.chips span{border-color:#000;color:#000}
.cta{background:#fff;color:#000;border:2px solid #000}.ctaurl{color:#000}
.brand img{filter:grayscale(1) contrast(1.4)}
.role,.tryask,.snap{background:#fff!important;border:1.5px solid #000;box-shadow:none!important}.role.kid,.role.you{border-left-width:5px}.tryask .rolel,.tip2 b{color:#000}.snap img{filter:grayscale(1)}.snapin{border:1.5px solid #000;box-shadow:none!important}.snap:before{background:#ccc}
.before,.after,.example,.glance div,.say,.trouble,.donebox{background:#fff!important;border:1.5px solid #000}.donetick{background:#000}.donebox b,.saylab,.glance span{color:#000}.photo img{filter:grayscale(1)}
.before,.after,.example{background:#fff!important;border:1.5px solid #000}.after{border-width:2.5px}
.before .tag,.after .tag{color:#000}.before li{text-decoration-color:#000}`;
}

// ─── The Future-Ready Skills Map: same design system, map-specific pages ───
export function buildMapHtml(g, mode, { bonus = false, review = false, tpt = false } = {}) {
  const bw = mode === 'print-bw';
  LINE_ART = bw;
  const layout = mode === 'phone' ? 'phone' : 'print';
  let pn = 1; // cover is page 1
  const foot = (label) => `<footer class="foot"><span>The Future-Ready Skills Map &middot; ${esc(label)}</span><span class="pnum">${++pn}</span></footer>`;
  // Page numbers are fixed by structure, so the contents page can list them up front.
  const o = tpt ? 1 : 0;
  const P = { welcome: 2 + o, toc: 3 + o, start: 4 + o, glance: 5 + o };
  let n0 = 6 + o; const bandStart = g.bands.map((b) => { const s0 = n0; n0 += b.pages.length + 2; return s0; });
  const closingPage = n0;
  const areaTag = (a) => `<span class="atag" style="--ac:${a.color}">${esc(a.name)}</span>`;

  const cover = `
<section class="pg cover map-cover" id="cover">
  ${contours()}
  <div class="cover-in">
    <div class="eyebrow">${esc(g.category)}</div>
    <h1>${esc(g.title)}</h1>
    <p class="tagline">${esc(g.tagline)}</p>
    <div class="chips">${g.chips.map((c) => `<span>${esc(c)}</span>`).join('')}</div>
    <div class="coverbody">
      <figure class="snap mapsnap"><img src="${img(g.photo.src)}" alt=""></figure>
      <div class="areadots">${g.areas.map((a) => `<span style="--ac:${a.color}">${esc(a.name)}</span>`).join('')}</div>
    </div>
  </div>
  <div class="brand"><img src="${WORDMARK}" alt="Anywhere Learning"></div>
</section>`;

  const terms = tpt ? `
<section class="pg" id="terms">
  <div class="eyebrow">Thank you</div>
  <h2>Thank you for choosing this map</h2>
  <p class="lead blk">I'm Amelie, a former teacher of fifteen years and a homeschooling mom of two. I made this map for the question I hear most from parents: am I actually preparing my kid for real life? I hope it gives you a clear, calm picture of what matters at every age, and a few good ideas to start with this week.</p>
  <div class="box blk"><div class="label">Terms of use</div><p>This guide is for use by one family or one classroom. Please don't share, resell, or upload it, including to shared drives or websites.</p></div>
  <div class="box blk"><div class="label">If it helps you</div><p>A review on TPT means the world to a small shop like mine, and it helps other parents and teachers find it. I read every one.</p></div>
  ${foot('Thank you')}
</section>` : '';

  const welcome = `
<section class="pg">
  <div class="eyebrow">Welcome</div>
  <h2>Before you start</h2>
  ${g.welcome.map((p, i) => `<p class="${i === 0 ? 'lead big' : 'lead'} blk">${esc(p)}</p>`).join('')}
  <div class="box blk"><div class="label">A note about ages</div><p>${esc(g.agesNote)}</p></div>
  <div class="box blk"><div class="label">About the checkboxes</div><p>${esc(g.checkNote)}</p></div>
  <p class="legal blk">${esc(g.disclaimer)}</p>
  ${foot('Welcome')}
</section>`;

  const toc = `
<section class="pg" id="toc">
  <div class="eyebrow">Contents</div>
  <h2>Find your way</h2>
  <div class="toc blk">
    <a class="tocrow" href="#start"><span>Your first 10 minutes</span><i></i><b>${P.start}</b></a>
    <a class="tocrow" href="#glance"><span>The whole map on one page</span><i></i><b>${P.glance}</b></a>
  </div>
  ${g.bands.map((b, bi) => `
  <div class="tocband blk ${b.id}">
    <a class="tochead" href="#band-${b.id}"><span class="tlabel">${esc(b.label)}</span><span class="tname">${esc(b.name)}</span><b>${bandStart[bi]}</b></a>
    <div class="tocareas">${g.areas.map((ar, i) => `<a href="#${b.id}-${ar.slug}" style="--ac:${ar.color}"><span>${esc(ar.name)}</span><b>${bandStart[bi] + 1 + i}</b></a>`).join('')}
      <a href="#week-${b.id}"><span>What a week could look like</span><b>${bandStart[bi] + 13}</b></a></div>
  </div>`).join('')}
  <div class="toc blk"><a class="tocrow" href="#closing"><span>You're raising someone ready</span><i></i><b>${closingPage}</b></a></div>
  ${foot('Contents')}
</section>`;

  const start = `
<section class="pg" id="start">
  <div class="eyebrow">Start here</div>
  <h2>Your first 10 minutes</h2>
  <div class="startsteps blk">${g.start.map(([t, d], i) => `
    <div class="ss"><span class="tipn">${i + 1}</span><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></div>`).join('')}
  </div>
  <p class="why blk">${esc(g.startClose)}</p>
  ${foot('Start here')}
</section>`;

  const glance = `
<section class="pg" id="glance">
  <div class="eyebrow">At a glance</div>
  <h2>The whole map on one page</h2>
  <p class="why blk">Find your kid's column, read down, then turn to the areas you circle.</p>
  <div class="glancet blk">
    <div class="gh"></div><div class="gh">${esc(g.bands[0].label)}<b>${esc(g.bands[0].name)}</b></div><div class="gh">${esc(g.bands[1].label)}<b>${esc(g.bands[1].name)}</b></div>
    ${g.areas.map((a, i) => `<div class="ga" style="--ac:${a.color}">${esc(a.name)}</div><div class="gc">${esc(g.glance[i][0])}</div><div class="gc">${esc(g.glance[i][1])}</div>`).join('')}
  </div>
  ${foot('At a glance')}
</section>`;

  const bandPages = g.bands.map((b) => {
    const intro = `
<section class="pg bandintro ${b.id}" id="band-${b.id}">
  <div class="bandbanner"><span class="bblabel">${esc(b.label)}</span><span class="bbname">${esc(b.name)}</span></div>
  <h2>${esc(b.title)}</h2>
  ${b.intro.map((p) => `<p class="lead blk">${esc(p)}</p>`).join('')}
  <div class="focusbox blk"><div class="label">Focus over formality</div><p>If you only do three things consistently, make them:</p>
    <ol>${b.focus.map((f) => `<li>${esc(f)}</li>`).join('')}</ol></div>
  ${foot(b.label)}
</section>`;
    const areas = b.pages.map((p, i) => {
      const a = g.areas[i];
      return `
<section class="pg area" id="${b.id}-${a.slug}" style="--ac:${a.color}">
  <header class="areahead">
    <span class="abadge"></span>
    <div><div class="bandpill ${b.id}">${esc(b.label)} &middot; ${esc(b.name)}</div><div class="eyebrow">Area ${i + 1} of 12</div><h2>${esc(a.name)}</h2><p class="asub">${esc(p.subtitle)}</p></div>
  </header>
  <div class="blk"><div class="label">What to develop</div><ul class="dots">${p.develop.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
  <div class="box blk"><div class="label">${esc(b.by)}</div><ul class="checks">${p.looks.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
  <div class="blk"><div class="label">${esc(b.waysLabel)}</div><ul class="ways">${p.ways.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
  <div class="talk blk"><div class="label">Real talk${review && p.talkNew ? ' <span class="newflag">New, please review</span>' : ''}</div><p>${esc(p.talk)}</p></div>
  <div class="lib blk"><div class="label">${tpt ? "Related Anywhere Learning activities" : "In the library"}</div><div class="libchips">${p.library.map((x) => `<span>${esc(x)}</span>`).join('')}</div></div>
  ${foot(`${b.label} · ${a.name}`)}
</section>`;
    }).join('');
    const tag = (s) => s.split(' & ').length ? `<span class="wtag">${esc(s)}</span>` : '';
    const week = `
<section class="pg" id="week-${b.id}">
  <div class="bandpill ${b.id}">${esc(b.label)} &middot; ${esc(b.name)}</div>
  <h2>What a week could look like</h2>
  <p class="why blk">Not a schedule. Just a sketch of how these skills weave into everyday life.</p>
  <div class="week blk">${b.week.map(([d, m, mt, a, at]) => `
    <div class="wd">${esc(d)}</div>
    <div class="wc"><span class="wl">Morning</span>${esc(m)} ${tag(mt)}</div>
    <div class="wc"><span class="wl">Afternoon</span>${esc(a)} ${tag(at)}</div>`).join('')}
  </div>
  <div class="box blk"><div class="label">Weekend</div><p>${esc(b.weekend)}</p></div>
  <div class="focusbox blk"><div class="label">If you only do three things this week</div><ol>${b.focus.map((f) => `<li>${esc(f)}</li>`).join('')}</ol><p class="wclose">${esc(b.weekClose)}</p></div>
  ${foot(`${b.label} · A week`)}
</section>`;
    return intro + areas + week;
  }).join('');

  const closing = `
<section class="pg finish" id="closing">
  ${contours()}
  <div class="eyebrow">One last thing</div>
  <h2>You're raising someone ready</h2>
  ${g.closing.map((p) => `<p class="lead blk">${esc(p)}</p>`).join('')}
  ${tpt
    ? `<div class="box blk"><div class="label">Keep going</div><p>Every area in this map has hands-on activities in the Anywhere Learning Studio store, each with your job and your kid's job at every step.</p></div>`
    : bonus
    ? `<div class="cta blk"><p>${esc(g.cta)}</p><span class="ctaurl">${esc(g.ctaUrl)}</span></div>`
    : `<a class="donebox blk" href="${esc(g.memberUrl)}"><span class="donetick">&#10003;</span><span>${esc(g.memberClose)}</span><b>Open my trail &rarr;</b></a>`}
  <p class="legal blk">&copy; Anywhere Learning &middot; For your family's use. Please don't share, resell or upload this guide. &middot; anywherelearning.co</p>
  ${foot('The end')}
</section>`;

  const accent = '#bf7c48', soft = '#f6e9dc';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(g.title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=DM+Sans:ital,wght@0,400;0,500;0,700;1,400&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
<style>${css(layout, accent, soft, bw)}${mapCss(layout, bw)}</style></head>
<body class="${layout}${bw ? ' bw' : ''}">${cover}${terms}${welcome}${toc}${start}${glance}${bandPages}${closing}</body></html>`;
}

function mapCss(layout, bw) {
  return `
.lead.big{font-size:1.12em;font-weight:500}
.pnum{font:800 13px 'Bricolage Grotesque';letter-spacing:0;color:var(--ink)}
.toc{display:grid;gap:2px}
.tocrow,.tocareas a,.tochead{display:flex;align-items:baseline;gap:8px;color:var(--ink);text-decoration:none}
.tocrow{padding:9px 2px;border-bottom:1px dotted rgba(93,125,83,.35);font-weight:700}
.tocrow i{flex:1}.toc b,.tocareas b,.tochead b{font:800 1em 'Bricolage Grotesque'}
.tocband{border-radius:16px;overflow:hidden;border:1px solid rgba(93,125,83,.2);background:var(--card)}
.tochead{padding:12px 16px;color:#fff;align-items:center}
.tocband.build .tochead{background:#4f8aa0}.tocband.apply .tochead{background:#bf7c48}
.tlabel{font:700 11px 'JetBrains Mono';letter-spacing:.12em;text-transform:uppercase}
.tname{flex:1;font:800 22px 'Bricolage Grotesque'}
.tochead b{font-size:18px}
.tocareas{display:grid;padding:8px 16px 10px}
.tocareas a{padding:5px 0;border-bottom:1px dotted rgba(93,125,83,.25);font-size:.95em}
.tocareas a span{flex:1;position:relative;padding-left:16px}
.tocareas a span:before{content:'';position:absolute;left:0;top:.42em;width:9px;height:9px;border-radius:3px;background:var(--ac,#999)}
.bandbanner{display:flex;flex-direction:column;border-radius:20px;padding:22px 26px;color:#fff;margin-bottom:26px}
.bandintro h2{margin:0 0 6px}
.bandintro h2 + .lead{margin-top:10px}
.bandintro.build .bandbanner{background:linear-gradient(135deg,#4f8aa0,#3f7187)}
.bandintro.apply .bandbanner{background:linear-gradient(135deg,#c98552,#a8683b)}
.bblabel{font:800 34px/1 'Bricolage Grotesque'}
.bbname{font:700 14px 'JetBrains Mono';letter-spacing:.3em;text-transform:uppercase;margin-top:8px;opacity:.9}
.bandpill{display:inline-block;align-self:flex-start;font:700 10.5px 'JetBrains Mono';letter-spacing:.1em;text-transform:uppercase;color:#fff;padding:4px 9px;border-radius:6px;margin-bottom:4px}
.bandpill.build{background:#4f8aa0}.bandpill.apply{background:#bf7c48}
.atag{display:inline-block;font:700 11px 'JetBrains Mono';letter-spacing:.06em;padding:3px 8px;border-radius:6px;background:var(--ac);color:#fff}
.areadots{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:18px}
.areadots span{font:700 10.5px 'JetBrains Mono';letter-spacing:.05em;text-transform:uppercase;padding:5px 9px;border-radius:999px;background:var(--card);border:1.5px solid var(--ac);color:var(--ink)}
.mapsnap img{aspect-ratio:4/3;object-fit:cover}
.startsteps{display:grid;gap:12px}
.ss{display:flex;gap:14px;background:var(--card);border:1px solid rgba(93,125,83,.16);border-radius:16px;padding:14px 18px}
.ss h3{font-size:1.05em;margin-bottom:2px}
.glancet{display:grid;grid-template-columns:1.05fr 1.5fr 1.5fr;border-radius:14px;overflow:hidden;border:1px solid rgba(93,125,83,.2);background:var(--card)}
.gh{font:700 11px 'JetBrains Mono';letter-spacing:.1em;text-transform:uppercase;color:var(--muted);padding:9px 10px;background:var(--paper2)}
.gh b{display:block;font:800 15px 'Bricolage Grotesque';letter-spacing:0;text-transform:none;color:var(--ink)}
.ga{font:700 .86em 'DM Sans';color:var(--ink);padding:8px 10px;border-top:1px solid rgba(93,125,83,.14);border-left:5px solid var(--ac);display:flex;align-items:center}
.gc{font-size:.86em;line-height:1.35;padding:8px 10px;border-top:1px solid rgba(93,125,83,.14);border-left:1px solid rgba(93,125,83,.1)}
.focusbox{background:var(--forest);color:#fff;border-radius:16px;padding:16px 20px}
.focusbox .label{color:var(--gold)}.focusbox ol{margin:6px 0 0 20px}.focusbox li{margin:0 0 4px;font-weight:600}
.wclose{margin-top:8px;font-style:italic;color:#e8ecdf}
.areahead{display:flex;gap:14px;align-items:center}
.abadge{flex:none;width:52px;height:52px;border-radius:14px;background:var(--ac);transform:rotate(-4deg);box-shadow:0 3px 0 rgba(0,0,0,.12)}
.area h2{margin:2px 0 0;color:var(--ink)}
.asub{color:var(--ac);font-weight:700;margin-top:2px}
.area .eyebrow{color:var(--ac)}
.area .box{border-left:5px solid var(--ac)}
.checks li{position:relative;padding-left:28px;margin:0 0 8px}
.checks li:before{content:'';position:absolute;left:0;top:.2em;width:16px;height:16px;border:2px solid var(--ac);border-radius:4px;background:#fff}
.ways li{position:relative;padding-left:22px;margin:0 0 7px}
.ways li:before{content:'→';position:absolute;left:0;color:var(--ac);font-weight:700}
.talk{background:#fbf1dc;border-radius:16px;padding:14px 18px;border:1px dashed rgba(214,162,78,.7)}
.talk .label{color:#a9762f}.talk p{font-style:italic}
.newflag{font:700 9.5px 'JetBrains Mono';letter-spacing:.06em;background:#d0684a;color:#fff;padding:2px 6px;border-radius:4px;margin-left:6px;text-transform:uppercase}
.libchips{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.libchips span{display:flex;align-items:center;justify-content:center;text-align:center;font:600 .82em/1.25 'DM Sans';padding:7px 10px;border-radius:14px;background:var(--card);border:1.5px solid var(--ac)}
.week{display:grid;grid-template-columns:1.1in 1fr 1fr;gap:6px}
.week,.week + .box,.focusbox{width:100%;box-sizing:border-box;align-self:stretch}
.wd{font:800 15px 'Bricolage Grotesque';padding:10px 8px;background:var(--paper2);border-radius:10px;display:flex;align-items:center}
.wc{background:var(--card);border:1px solid rgba(93,125,83,.16);border-radius:10px;padding:9px 11px;font-size:.9em;line-height:1.4}
.wl{display:block;font:700 10px 'JetBrains Mono';letter-spacing:.1em;text-transform:uppercase;color:var(--trail);margin-bottom:2px}
.wtag{display:block;margin-top:4px;font:600 .82em 'DM Sans';color:var(--forest)}
${layout === 'phone' ? `
.glancet{grid-template-columns:1fr 1fr}.glancet .gh:first-child{display:none}.ga{grid-column:1/-1;background:var(--paper2)}
.week{grid-template-columns:1fr}.wd{margin-top:6px}` : `
.mapsnap{width:5.6in}
.areadots{max-width:6.4in;margin:.25in auto 0}
.blk{margin-top:calc(var(--sp,1) * 13px)}
.startsteps{gap:calc(var(--sp,1) * 12px)}
.ways{columns:2;column-gap:22px}.ways li{break-inside:avoid}
.bandbanner{padding:.4in .45in}.bblabel{font-size:56px}.bbname{font-size:18px}
.tocareas{grid-template-columns:1fr 1fr;column-gap:26px}
.tocband{margin-top:calc(var(--sp,1) * 10px)}`}
${bw ? `
.atag,.abadge{background:#fff!important;border:2px solid #000;color:#000}
.areadots span,.libchips span,.checks li:before{border-color:#000!important}
.ga{border-left-color:#000!important}
.focusbox{background:#fff;color:#000;border:2px solid #000}.focusbox .label{color:#000}.wclose{color:#000}
.talk{background:#fff;border-color:#000}.talk .label,.asub,.area .eyebrow,.ways li:before,.wl,.wtag{color:#000!important}
.area .box{border-left-color:#000!important}
.ss,.wc{border-color:#000}.wd,.gh{background:#eee}
.mapsnap img{filter:grayscale(1)}
.bandbanner,.tochead,.bandpill{background:#fff!important;color:#000!important;border:2.5px solid #000}
.tocareas a span:before{background:#fff;border:1.5px solid #000}` : ''}`;
}

// Free guide: 7 short activities, one per day, each in its own category colour.
// Same look as the library guides, lighter: why, what you need, four moves, three levels.
export function buildDaysHtml(g, mode, { tpt = false } = {}) {
  const bw = mode === 'print-bw';
  LINE_ART = bw;
  const layout = mode === 'phone' ? 'phone' : 'print';
  const base = ACCENTS['Outdoor Learning'];
  const n = g.days.length;
  const foot = (label) => `<footer class="foot"><span>${esc(g.title)}</span><span>${esc(label)}</span></footer>`;
  // The website's category colours (shop pills and card accents), so each day matches its category on the site.
  const WEB = { 'Outdoor Learning': '#588157', 'Real-World Math': '#8b7355', 'Creativity & Maker': '#c47a8f', 'Writing & Communication': '#5b8fa8', 'Entrepreneurship': '#c4836a', 'Planning & Problem-Solving': '#7a6da8' };
  const mix = (hex, w) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * w)); return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join(''); };
  const acc = (cat) => { const a = WEB[cat] ?? '#588157'; return { accent: a, soft: mix(a, 0.8), paper: mix(a, 0.93) }; };
  const tint = (cat) => { const a = acc(cat); return `--accent:${a.accent};--soft:${a.soft};--paper:${a.paper};--trail:${a.accent}`; };

  const cover = `
<section class="pg cover">
  ${contours()}
  <div class="cover-in">
    <div class="ctitle"><div class="eyebrow">Free guide</div>
    <h1 class="longtitle">${esc(g.title)}</h1>
    <p class="tagline">${esc(g.tagline)}</p>
    <div class="chips">${g.chips.map((c) => `<span>${esc(c)}</span>`).join('')}</div></div>
    <div class="polas">${g.days.map((d, k) => `<figure class="pola pl${k}"><img src="${img(d.photo)}" alt="" style="object-position:${d.focus}"><figcaption>${esc(d.coverSkill)}</figcaption></figure>`).join('')}</div>
    <ol class="htrail ctrail">${g.days.map((d, i) => `<li>${blaze(i + 1, 'sm')}<span>${esc(d.title)}</span></li>`).join('')}</ol>
  </div>
  <div class="brand"><img src="${WORDMARK}" alt="Anywhere Learning"></div>
</section>`;

  const L = g.letter;
  const letter = `
<section class="pg letter spread">
  ${contours()}
  <div class="grp"><div class="eyebrow">Welcome</div><h2>${esc(L.hello)}</h2></div>
  <div class="grp">${L.paras.map((p) => `<p class="lead">${esc(p)}</p>`).join('')}</div>
  <div class="box"><ul class="daylist">${L.list.map((x, i) => `<li><span class="ddot" style="background:${acc(g.days[i].category).accent}"></span><span><b>${esc(x.k)}</b>: ${esc(x.v)}</span></li>`).join('')}</ul></div>
  <p class="lead">${esc(L.close)}</p>
  <div class="grp"><p class="pull">${esc(L.pull)}</p><div class="byline"><img src="${img(g.avatar)}" alt="Amelie"><p>Made by <b>Amelie Drouin</b>,<br>former teacher and homeschooling mom</p></div></div>
  ${foot('Welcome')}
</section>`;

  const H = g.howto;
  const howto = `
<section class="pg howdays spread">
  <div class="grp"><div class="eyebrow">Before you start</div><h2>How to use this guide</h2></div>
  <p class="lead">${esc(H.intro)}</p>
  <div class="tips">${H.tips.map((t, i) => `
    <div class="tip"><span class="tipn">${i + 1}</span><div><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></div></div>`).join('')}
  </div>
  <div class="start">Let's start.</div>
  ${foot('How to use it')}
</section>`;

  const days = g.days.map((d, i) => `
<section class="pg day" style="${tint(d.category)}">
  <header class="stephead">
    ${blaze(i + 1)}
    <div><div class="eyebrow">Day ${i + 1} &middot; ${esc(d.category)} &middot; ${esc(d.time)}</div><h2>${esc(d.title)}</h2></div>
  </header>
  ${trail(n, i + 1)}
  <p class="dwhy">${esc(d.why)}</p>
  <p class="dlearn"><b>Practising</b> ${esc(d.learn)}</p>
  ${d.cards ? `<div class="dcards">${d.cards.map((c) => `
    <div class="dcard"><span class="dcl">Card</span><h3>${esc(c.name)}</h3><p>${esc(c.t)}</p></div>`).join('')}</div>` : ''}
  <div class="dgrid">
    <div class="dside">
      <div class="dneed"><div class="rolel">You'll need</div><p>${esc(d.need)}</p></div>
      <figure class="snap dsnap"><img src="${img(d.photo)}" alt="" style="object-position:${d.focus || '50% 40%'}"><figcaption>${esc(d.caption)}</figcaption></figure>
    </div>
    <div class="dmain">
      <div class="label">Do it together</div>
      <ol class="together">${d.together.map((t) => `<li><p>${esc(t)}</p></li>`).join('')}</ol>
    </div>
  </div>
  <div class="label lvlabel">Adjust the level</div>
  ${levelRow(d.levels)}
  ${tpt ? `<p class="dnext"><b>Loved this? Try next:</b> ${esc(d.next.t)}, ${esc(d.next.v)}. It's in the ${esc(d.next.tptBundle)} in my TPT store.</p>` : `<p class="dnext"><b>Loved this? Try next:</b> <a href="https://anywherelearning.co/shop/${d.next.slug}">${esc(d.next.t)}</a>, ${esc(d.next.v)}. It's in the library.</p>`}
  ${foot(`Day ${i + 1}`)}
</section>`).join('');

  const F = g.finish;
  const finishBox = tpt ? `
  <div class="box"><div class="label">${esc(F.fullTitle)}</div><p>${esc(F.tptFullText)}</p>
    <ul class="daylist full tptfull">${g.days.map((d, i) => `<li><span class="ddot" style="background:${acc(d.category).accent}"></span><span>Day ${i + 1}: <b>${esc(d.full)}</b>, ${esc(d.tptBundle)}</span></li>`).join('')}</ul></div>
  <div class="grp"><div class="byline"><img src="${img(g.avatar)}" alt="Amelie"><p>Made by <b>Amelie Drouin</b>,<br>former teacher and homeschooling mom</p></div><p class="legal">&copy; Anywhere Learning Studio &middot; Free for one family or one classroom. Please don't share, resell or upload this guide.</p></div>` : `
  <div class="box"><div class="label">${esc(F.fullTitle)}</div><p>${esc(F.fullText)}</p>
    <ul class="daylist full">${g.days.map((d, i) => `<li><span class="ddot" style="background:${acc(d.category).accent}"></span><span>Day ${i + 1}: <a href="https://anywherelearning.co/shop/${d.slug}"><b>${esc(d.full)}</b></a></span></li>`).join('')}</ul></div>
  <a class="cta" href="${esc(F.href)}"><p>${esc(F.cta)}</p><span class="ctaurl">${esc(F.url)} &rarr;</span></a>
  <div class="grp"><div class="byline"><img src="${img(g.avatar)}" alt="Amelie"><p>Made by <b>Amelie Drouin</b>,<br>former teacher and homeschooling mom</p></div><p class="legal">&copy; Anywhere Learning &middot; Free to use with your family &middot; anywherelearning.co</p></div>`;
  const finish = `
<section class="pg finish spread">
  ${contours()}
  <div class="grp"><div class="eyebrow">You made it</div><h2>${esc(F.headline)}</h2></div>
  <p class="lead">${esc(F.text)}</p>
  <p class="pull">${esc(F.quote)}</p>
${finishBox}
</section>`;

  const extra = `
a.cta{display:block;text-decoration:none;color:#fff}.daylist a,.dnext a{color:inherit;text-decoration:underline;text-decoration-color:color-mix(in srgb,currentColor 35%,transparent);text-underline-offset:2px}.dnext a{font-weight:700}
.byline{display:flex;align-items:center;gap:14px;justify-content:flex-end}.byline img{width:62px;height:62px;border-radius:50%;object-fit:cover;object-position:50% 35%;border:3px solid #fff;box-shadow:0 4px 12px -6px rgba(50,40,20,.5)}.byline p{font-size:14px;line-height:1.45;color:var(--muted)}.byline b{color:var(--forest)}.grp > .byline{margin-top:16px}.bw .byline img{filter:grayscale(1)}
.day .dgrid{align-items:stretch!important}.day .dside{display:flex;flex-direction:column}.day .dside .dsnap{flex:1;display:flex;flex-direction:column;margin-bottom:0}.day .dside .dsnap img{flex:1 1 0;min-height:1.05in;height:0!important}.day .dside .dsnap{transform:rotate(-1deg)!important;margin-top:0!important}
.day .dmain{justify-content:flex-start!important}.day .dmain .together{flex:1;justify-content:flex-start!important}
.day .levels .lv1{background:var(--soft)}.day .levels .lv2{background:color-mix(in srgb,var(--accent) 30%,white)}.day .levels .lv3{background:color-mix(in srgb,var(--accent) 42%,white)}.day .lvname{color:var(--accent)}.day .lvlabel,.day .dmain .label,.day .dneed .rolel{color:var(--accent)}
.day .dgrid{grid-template-columns:2.25in 1fr!important;gap:24px!important}.day .dsnap img{height:2.05in!important}.day .dsnap figcaption{font-size:11.5px!important}
.day .together li{padding:10px 14px!important}.day .together li p{font-size:14.5px!important;line-height:1.45!important}.day .together{gap:9px!important}.day .together li:before{width:26px!important;height:26px!important;font-size:14px!important}
.day .dwhy{font-size:16.5px!important}.day .lv p{font-size:13.5px!important}.day .dnext{font-size:13.5px!important}.day .dneed p{font-size:14px!important}.day .dcard p{font-size:13px!important}.day .dcard h3{font-size:14.5px!important}
.day > :is(.dwhy,.dcards,.dgrid,.lvlabel,.levels,.dnext,.trail){margin-top:calc(var(--sp,1) * 22px)!important}.day > .dlearn{margin-top:8px!important}.day > .levels{margin-top:10px!important}.day .dmain .label,.day .dside{margin:0}
.polas{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 0;margin:30px auto 0;max-width:6.6in}
.pola{width:1.62in;margin:0 -4px;background:#fff;padding:7px 7px 0;border-radius:3px;box-shadow:0 8px 18px -8px rgba(50,40,20,.45)}
.pola img{display:block;width:100%;height:1.42in;object-fit:cover;border-radius:2px}
.pola figcaption{font:italic 500 13px 'DM Sans';color:var(--ink);text-align:center;padding:8px 0 10px}
.pl0{transform:rotate(-4deg)}.pl1{transform:rotate(3deg) translateY(8px)}.pl2{transform:rotate(-2deg)}.pl3{transform:rotate(4deg) translateY(6px)}.pl4{transform:rotate(-3deg) translateY(4px)}.pl5{transform:rotate(2deg)}.pl6{transform:rotate(-4deg) translateY(6px)}
.cover .ctrail{margin-top:0}.cover .cover-in{flex:1;display:flex;flex-direction:column;justify-content:space-evenly}.cover .cover-in > .polas{margin:0 auto}.pola{width:1.7in!important}.pola img{height:1.38in!important}.pola figcaption{font-size:13.5px!important;white-space:nowrap;letter-spacing:-.01em}
.phone .polas{max-width:100%}.phone .pola{width:31%}.phone .pola img{height:.95in}.phone .pola figcaption{font-size:10.5px}
.bw .pola img{filter:grayscale(1)}.bw .pola{border:1px solid #000}
.mosaic{display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(3,1.65in);gap:8px;margin-top:26px;grid-template-areas:'a a b c' 'a a b d' 'e f g g'}
.mt{position:relative;overflow:hidden;border-radius:12px;box-shadow:0 6px 16px -8px rgba(50,40,20,.45);border:3px solid #fff}.mt img{width:100%;height:100%;object-fit:cover;display:block}
.mt0{grid-area:a}.mt1{grid-area:b}.mt2{grid-area:c}.mt3{grid-area:d}.mt4{grid-area:e}.mt5{grid-area:f}.mt6{grid-area:g}
.mtn{position:absolute;left:8px;top:8px;width:26px;height:26px;border-radius:8px;display:grid;place-items:center;color:#fff;font:800 14px 'Bricolage Grotesque';transform:rotate(-4deg);box-shadow:0 2px 0 rgba(0,0,0,.15)}
.cover .coverbody{flex:none!important;gap:0!important}
.phone .mosaic{grid-template-rows:repeat(3,.85in);gap:5px}.bw .mt img{filter:grayscale(1)}.bw .mtn{background:#000!important}
.dgrid{grid-template-columns:2.55in 1fr!important;align-items:start!important;gap:26px!important}.dsnap img{width:100%!important;height:2.35in!important;object-fit:cover!important}.dside{gap:16px!important}
.together li{padding:12px 16px!important}.together li p{font-size:15px!important;line-height:1.5!important}.day .together{gap:11px!important}.dwhy{font-size:17.5px!important}.day .lv p{font-size:14px!important}
.pg.spread{justify-content:center!important}.spread > *:not(.foot):not(.topo) + *:not(.foot){margin-top:calc(var(--sp,1) * 18px)!important}
.letter .lead,.howdays .lead,.finish .lead{font-size:17px!important;line-height:1.5}
.day .dside{justify-content:flex-start}.day .dside .snap{order:0}.day .dside .dneed{order:0}.day .together{justify-content:flex-start}.day .together li{flex:none}.day .dmain{justify-content:center}
.week .wkimg img{height:1.55in!important}.week .wkt b{font-size:16px!important}.week .wks{font-size:13px!important}.week .wkd{font-size:10.5px!important}
.hgrid{display:grid;grid-template-columns:1fr 2.6in;gap:24px;align-items:center}.hgrid .tips{grid-template-columns:1fr!important;gap:12px}.hsnap{order:0!important;margin:0;width:100%;max-width:none;transform:rotate(2deg)}.hsnap img{height:3.3in;object-fit:cover}.pg > .hgrid{margin-top:calc(var(--sp,1) * 16px)}
.wkany{display:flex;flex-direction:column;justify-content:center;gap:6px;padding:14px;background:var(--soft);border-top-color:var(--gold)}.wkany b{font:700 16px 'Bricolage Grotesque'}.wkany span{font-size:13px;line-height:1.4;color:var(--muted)}
.strip .snap{width:2.25in!important}.strip img{height:2.5in!important}.pg.spread{display:flex!important;flex-direction:column!important}.spread > .foot{position:absolute}.grp > h2{margin-top:6px}.grp > .lead + .lead{margin-top:12px}.grp > .sign{margin-top:10px}.grp > .legal{margin-top:14px}
.daylist li{display:flex;align-items:baseline;gap:10px;margin:0 0 8px}.daylist li:last-child{margin:0}.ddot{flex:none;width:11px;height:11px;border-radius:50%;transform:translateY(1px)}.daylist.full{margin-top:10px;columns:2;column-gap:22px}.daylist.full li{break-inside:avoid}.letter .daylist li{font-size:15.5px}.finish .lead{font-size:18px!important}
.phone .hgrid{grid-template-columns:1fr}.phone .hsnap{width:70%;margin:0 auto}
.howdays .tips{grid-template-columns:1fr 1fr!important;gap:14px}.phone .howdays .tips{grid-template-columns:1fr!important}.howdays .tip{flex-direction:row!important}.howdays .tip h3{font-size:17px}.howdays .tip p{font-size:15px}.howdays .lv p,.day .lv p{font-size:14.5px}.howdays .tip{padding:16px 18px}
.dwhy{font-size:19px!important}.day:has(.dcards) .gtall .dsnap img{height:2.45in!important}.dlearn{font-size:14px;color:var(--muted)}.dlearn b{font:700 11px 'JetBrains Mono';letter-spacing:.12em;text-transform:uppercase;color:var(--accent);margin-right:8px}.dnext{font-size:14px;padding:11px 16px;border-radius:12px;background:var(--soft)}.dnext b{color:var(--accent)}.pg > :is(.dlearn){margin-top:6px!important}.pg > .dnext{margin-top:calc(var(--sp,1) * 14px)}.bw .dnext{background:#fff;border:1.5px solid #000}.bw .dnext b,.bw .dlearn b{color:#000}
.dgrid.gwide{grid-template-columns:3.2in 1fr!important}.dgrid.gtall{grid-template-columns:2.6in 1fr!important}.gtall .dsnap img{height:2.95in!important}.dgrid{align-items:start!important}
.dsnap figcaption{font-size:13px!important}
.dneed p{font-size:15px!important}
.together li{padding:13px 16px!important}.together li p{font-size:15.5px!important}.day .together{gap:12px!important}.together li:before{width:32px!important;height:32px!important;font-size:17px!important}
.dcard p{font-size:14px!important}.dcard h3{font-size:16px!important}
.strip .snap{width:2.3in!important}.strip img{height:1.75in!important}.finish .box p{font-size:15.5px}
.phone .week .wkimg img{height:1.1in!important}.phone .dgrid{grid-template-columns:1fr!important}.phone .gtall .dsnap img{height:auto!important;aspect-ratio:3/4}.phone .strip .snap{width:30%!important}.phone .strip img{height:1in!important}
.pull{font:500 italic 18px/1.4 'DM Sans';color:var(--forest);border-left:4px solid var(--gold);padding-left:14px}
.sign{font:800 22px 'Bricolage Grotesque';text-align:right}.sign span{display:block;font:500 12px 'DM Sans';color:var(--muted)}
.letter .lead,.howdays .lead,.finish .lead{font-size:15.5px}
.week{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.wk{background:var(--card);border:1px solid rgba(93,125,83,.16);border-radius:14px;overflow:hidden;border-top:4px solid var(--accent)}
.wkimg img{display:block;width:100%;height:1.05in;object-fit:cover;object-position:50% 30%}
.wkt{padding:8px 10px 10px;display:flex;flex-direction:column;gap:2px}.wkd{font:700 10px 'JetBrains Mono';letter-spacing:.12em;text-transform:uppercase;color:var(--accent)}.wkt b{font:700 14px/1.2 'Bricolage Grotesque'}.wks{font-size:12px;line-height:1.35;color:var(--muted)}
.howdays .tips{grid-template-columns:1fr 1fr}.howdays .tip{flex-direction:row;gap:12px}
.day .eyebrow{letter-spacing:.12em}
.dwhy{font-size:17px;line-height:1.45;color:var(--ink)}
.dgrid{display:grid;gap:22px;align-items:stretch}.dgrid.gwide{grid-template-columns:2.7in 1fr}.dgrid.gtall{grid-template-columns:2.2in 1fr}
.dside{display:flex;flex-direction:column;gap:14px}
.dsnap{margin:4px 0 0;width:100%;max-width:none;transform:rotate(-1.5deg);padding:8px 8px 10px}.dsnap img{width:100%;height:auto}.gtall .dsnap img{height:2.4in;object-fit:cover;object-position:50% 30%}
.dsnap figcaption{font-size:12px;line-height:1.35;margin-top:7px;text-wrap:balance}.dsnap:before{width:70px;height:18px;margin-left:-35px;top:-8px}
.dneed{padding:12px 16px;border-radius:14px;border:1.5px dashed rgba(93,125,83,.35)}.dneed .rolel{color:var(--forest)}.dneed p{font-size:14px}
.dmain{display:flex;flex-direction:column}
.together{list-style:none;counter-reset:t;display:flex;flex-direction:column;justify-content:space-between;gap:10px;flex:1}
.together li{counter-increment:t;display:flex;gap:14px;align-items:center;background:var(--card);border:1px solid rgba(93,125,83,.16);border-radius:14px;padding:12px 16px;flex:1}
.together li p{font-size:15px;line-height:1.45}
.together li:before{content:counter(t);flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:8px;background:var(--accent);color:#fff;font:800 15px 'Bricolage Grotesque';transform:rotate(-4deg)}
.dcards{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.dcard{background:var(--soft);border-radius:14px;padding:10px 13px}.dcl{font:700 9.5px 'JetBrains Mono';letter-spacing:.14em;text-transform:uppercase;color:var(--accent)}.dcard h3{font-size:15px;margin:2px 0 3px}.dcard p{font-size:13px;line-height:1.4}
.strip{display:flex;justify-content:center;gap:18px}.strip .snap{margin:0;width:2in;max-width:none;padding:7px 7px 9px}.strip img{height:1.45in;object-fit:cover}.strip .sp0{transform:rotate(-3deg)}.strip .sp1{transform:rotate(2deg) translateY(8px)}.strip .sp2{transform:rotate(-1deg)}
.pg > :is(.dwhy,.dcards,.dgrid,.week,.weeklabel,.sign,.strip,.pull){margin-top:calc(var(--sp,1) * 14px)}
.phone .week{grid-template-columns:1fr 1fr}.phone .dgrid{grid-template-columns:1fr!important}.phone .gtall .dsnap{width:70%;margin:0 auto}.phone .dcards{grid-template-columns:1fr}.phone .strip .snap{width:30%}.phone .strip img{height:1in}.phone .howdays .tips{grid-template-columns:1fr}
.bw .together li:before{background:#000}.bw .together li,.bw .dcard,.bw .wk{border:1.5px solid #000;background:#fff}.bw img{filter:grayscale(1)}.bw .dneed{border-color:#000}`;

  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(g.title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=DM+Sans:ital,wght@0,400;0,500;0,700;1,400&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
<style>${css(layout, base.accent, base.soft, bw, base.paper)}${extra}${tpt ? TPT_CSS + '.daylist.tptfull{columns:1}.print .thankspg{justify-content:center!important}' : ''}</style></head>
<body class="${layout}${bw ? ' bw' : ''}">${cover}${tpt ? tptThanks() : ''}${letter}${howto}${days}${finish}</body></html>`;
}


// Free guide: The Capable Kid Guide. Same look as the library guides:
// cover, why, the four-stage method, three rules, one page per age stage
// (eight skills with tick boxes and the library guide that builds each),
// then the finish page with the free-trial link.
export function buildCapableHtml(g, mode) {
  const bw = mode === 'print-bw';
  LINE_ART = bw;
  const layout = mode === 'phone' ? 'phone' : 'print';
  const base = ACCENTS['Outdoor Learning'];
  const foot = (label) => `<footer class="foot"><span>${esc(g.title)}</span><span>${esc(label)}</span></footer>`;
  const mix = (hex, w) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * w)); return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join(''); };
  const tint = (a) => `--accent:${a};--soft:${mix(a, 0.8)};--paper:${mix(a, 0.94)};--trail:${a}`;
  const byline = `<div class="byline"><img src="${img(g.avatar)}" alt="Amelie"><p>Made by <b>Amelie Drouin</b>,<br>former teacher and homeschooling mom</p></div>`;

  const cover = `
<section class="pg cover ckcover">
  ${contours()}
  <div class="cover-in">
    <div class="ctitle"><div class="eyebrow">Free guide</div>
    <h1>${esc(g.title)}</h1>
    <p class="tagline">${esc(g.tagline)}</p>
    <div class="chips">${g.chips.map((c) => `<span>${esc(c)}</span>`).join('')}</div></div>
    <figure class="snap cksnap"><img src="${img(g.photo.src)}" alt="${esc(g.photo.alt)}"><figcaption>${esc(g.photo.caption)}</figcaption></figure>
    <ol class="ckstages">${g.stages.map((s, i) => `<li style="${tint(s.accent)}">${blaze(i + 1, 'sm')}<span><b>${esc(s.ages)}</b>${esc(s.title)}</span></li>`).join('')}</ol>
  </div>
  <div class="brand"><img src="${WORDMARK}" alt="Anywhere Learning"></div>
</section>`;

  const W = g.why;
  const why = `
<section class="pg spread ckwhy">
  ${contours()}
  <div class="grp"><div class="eyebrow">${esc(W.eyebrow)}</div><h2>${esc(W.title)}</h2></div>
  <div class="grp">${W.paras.map((p) => `<p class="lead">${esc(p)}</p>`).join('')}</div>
  <p class="pull">${esc(W.pull)}</p>
  ${byline}
  ${foot('Why')}
</section>`;

  const M = g.method;
  const method = `
<section class="pg spread ckmethod">
  <div class="grp"><div class="eyebrow">${esc(M.eyebrow)}</div><h2>${esc(M.title)}</h2></div>
  <p class="lead">${esc(M.intro)}</p>
  <ol class="ckrelease">${M.stages.map((s, i) => `<li><span class="tipn">${i + 1}</span><div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div></li>`).join('')}</ol>
  <p class="lead">${esc(M.after)}</p>
  <div class="cknote"><b>Coaching note</b><p>${esc(M.note)}</p></div>
  ${foot('The method')}
</section>`;

  const R = g.rules;
  const rules = `
<section class="pg spread ckrules">
  ${contours()}
  <div class="grp"><div class="eyebrow">${esc(R.eyebrow)}</div><h2>${esc(R.title)}</h2></div>
  <div class="tips">${R.items.map((t, i) => `<div class="tip"><span class="tipn">${i + 1}</span><div><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></div></div>`).join('')}</div>
  <div class="box ckhow"><div class="label">How to use the next pages</div><p>${esc(R.how)}</p>
    <ul class="cklegend">${g.stages.map((s) => `<li><span class="ddot" style="background:${s.accent}"></span><span><b>${esc(s.ages)}</b>: ${esc(s.title)}</span></li>`).join('')}</ul></div>
  ${foot('Three rules')}
</section>`;

  const stages = g.stages.map((s, i) => `
<section class="pg ckstage" style="${tint(s.accent)}">
  <header class="stephead">${blaze(i + 1)}<div><div class="eyebrow">${esc(s.ages)}</div><h2>${esc(s.title)}</h2></div></header>
  <p class="ckintro">${esc(s.intro)}</p>
  <div class="label cklabel">What they can own</div>
  <div class="ckskills">${s.skills.map((k) => `
    <div class="ckskill"><span class="ckbox"></span><div><h3>${esc(k.title)}</h3><p>${esc(k.text)}</p>${k.guide ? `<a class="ckguide" href="https://anywherelearning.co/shop/${k.guide.slug}">In the library: <b>${esc(k.guide.title)}</b></a>` : ''}</div></div>`).join('')}
  </div>
  <div class="cknote"><b>Coaching note</b><p>${esc(s.note)}</p></div>
  ${foot(s.ages)}
</section>`).join('');

  const F = g.finish;
  const finish = `
<section class="pg spread finish ckfinish">
  ${contours()}
  <div class="grp"><div class="eyebrow">${esc(F.eyebrow)}</div><h2>${esc(F.headline)}</h2></div>
  <div class="grp">${F.paras.map((p) => `<p class="lead">${esc(p)}</p>`).join('')}</div>
  <a class="cta" href="${esc(F.href)}"><p>${esc(F.cta)}</p><span class="ctaurl">${esc(F.url)} &rarr;</span></a>
  <div class="box ckbio"><img src="${img(g.avatar)}" alt="Amelie"><div><div class="label">Who's behind this</div><p>${esc(F.bio)}</p></div></div>
  <p class="legal">&copy; Anywhere Learning &middot; Free to use with your family &middot; anywherelearning.co</p>
</section>`;

  const extra = `
a.cta{display:block;text-decoration:none;color:#fff}
.pg.spread{display:flex!important;flex-direction:column!important;justify-content:center!important}.spread > .foot{position:absolute}.spread > *:not(.foot):not(.topo) + *:not(.foot){margin-top:calc(var(--sp,1) * 18px)!important}.grp > h2{margin-top:6px}.grp > .lead + .lead{margin-top:12px}
.spread .lead{font-size:16.5px;line-height:1.55}
.pull{font:500 italic 19px/1.4 'DM Sans';color:var(--forest);border-left:4px solid var(--gold);padding-left:14px}
.byline{display:flex;align-items:center;gap:14px;justify-content:flex-end}.byline img{width:62px;height:62px;border-radius:50%;object-fit:cover;object-position:50% 35%;border:3px solid #fff;box-shadow:0 4px 12px -6px rgba(50,40,20,.5)}.byline p{font-size:14px;line-height:1.45;color:var(--muted)}.byline b{color:var(--forest)}
.ckcover .cover-in{flex:1;display:flex;flex-direction:column;justify-content:space-evenly}
.cksnap{transform:rotate(-2deg);max-width:5.4in;margin:0 auto}.cksnap img{height:3.6in;object-fit:cover;object-position:50% 45%}.cksnap figcaption{font-size:14px;font-style:italic}
.ckstages{list-style:none;display:flex;justify-content:center;gap:18px;padding:0;margin:0}.ckstages li{display:flex;align-items:center;gap:10px}.ckstages .blaze{background:var(--accent)}.ckstages span b{display:block;font:700 11px 'JetBrains Mono';letter-spacing:.1em;text-transform:uppercase;color:var(--accent)}.ckstages li > span:last-child{font:700 16px 'Bricolage Grotesque';line-height:1.2}
.ckrelease{list-style:none;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:12px}.ckrelease li{display:flex;gap:14px;background:var(--card);border:1px solid rgba(93,125,83,.16);border-radius:16px;padding:15px 17px}.ckrelease h3{font-size:18px;margin-bottom:4px}.ckrelease p{font-size:15px;line-height:1.45}
.cknote{background:#f6e9dc;border-left:5px solid var(--gold);border-radius:14px;padding:14px 18px}.cknote b{font:700 11px 'JetBrains Mono';letter-spacing:.14em;text-transform:uppercase;color:#a0672f}.cknote p{margin-top:5px;font-size:15.5px;line-height:1.5}
.ckrules .tips{grid-template-columns:1fr}.ckrules .tip h3{font-size:19px}.ckrules .tip p{font-size:16px;line-height:1.5}
.ckhow p{font-size:15.5px;line-height:1.5}.cklegend{list-style:none;padding:0;margin-top:10px;display:flex;flex-wrap:wrap;gap:6px 22px}.cklegend li{display:flex;align-items:center;gap:8px;font-size:14.5px}.ddot{flex:none;width:11px;height:11px;border-radius:50%}
.ckstage{display:flex;flex-direction:column}.ckintro{font-size:16px;line-height:1.5;margin-top:16px}.cklabel{color:var(--accent);margin:18px 0 10px}
.ckskills{display:grid;grid-template-columns:1fr 1fr;gap:10px 12px;flex:1;align-content:start}
.ckskill{display:flex;gap:11px;background:var(--card);border:1px solid rgba(93,125,83,.16);border-top:4px solid var(--accent);border-radius:14px;padding:11px 14px}
.ckbox{flex:none;width:18px;height:18px;border:2px solid var(--accent);border-radius:4px;margin-top:2px;background:#fff}
.ckskill h3{font-size:16px;margin-bottom:3px}.ckskill p{font-size:13.5px;line-height:1.42}
.ckguide{display:inline-block;margin-top:6px;font-size:12px;color:var(--accent);text-decoration:none}.ckguide b{text-decoration:underline;text-underline-offset:2px}
.ckstage .cknote{margin-top:14px}
.ckbio{display:flex;gap:16px;align-items:center}.ckbio img{flex:none;width:84px;height:84px;border-radius:50%;object-fit:cover;object-position:50% 35%;border:3px solid #fff;box-shadow:0 4px 12px -6px rgba(50,40,20,.5)}.ckbio p{font-size:15px;line-height:1.5}
.ckfinish .cta p{font-size:19px;font-weight:700}.legal{font-size:12px;color:var(--muted);text-align:center}
.phone .ckrelease,.phone .ckskills{grid-template-columns:1fr}.phone .cksnap img{height:2.4in}.phone .ckstages{flex-direction:column;align-items:flex-start;gap:8px;margin:0 auto}.phone .ckskills{flex:none}
.print .spread h2{font-size:46px}.print .spread .lead{font-size:18.5px;line-height:1.55}.print .pull{font-size:22px}.print .ckrelease h3{font-size:20px}.print .ckrelease p{font-size:16.5px}.print .ckrelease li{padding:18px 20px}.print .cknote p{font-size:16.5px}.print .ckrules .tip{flex-direction:row!important;padding:20px 22px}.print .ckrules .tip h3{font-size:21px}.print .ckrules .tip p{font-size:17.5px}.print .ckhow p{font-size:16.5px}.print .ckbio p{font-size:16.5px}.print .ckfinish .cta p{font-size:22px}.print .ckwhy .byline p{font-size:15px}.print .ckstages li > span:last-child{font-size:18px}.ckcover h1{font-size:76px!important}.print .cksnap img{height:4.1in}.print .ckstage h2{font-size:40px}
.bw .cknote{background:#fff;border:1.5px solid #000}.bw .cknote b{color:#000}.bw .ckskill,.bw .ckrelease li{border:1.5px solid #000;background:#fff}.bw .ckbox{border-color:#000}.bw .ckguide{color:#000}.bw img{filter:grayscale(1)}.bw .ckstages .blaze{background:#000}`;

  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(g.title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=DM+Sans:ital,wght@0,400;0,500;0,700;1,400&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
<style>${css(layout, base.accent, base.soft, bw, base.paper)}${extra}</style></head>
<body class="${layout}${bw ? ' bw' : ''}">${cover}${why}${method}${rules}${stages}${finish}</body></html>`;
}

// ─── Free idea-list checklists: same design system, data from lib/ideas.ts ───
// Built by scripts/idea-list-json.ts so the printable always matches the web page.
export function buildListHtml(g, mode, { tpt = false, heights = null, scale = 1 } = {}) {
  const bw = mode === 'print-bw';
  LINE_ART = bw;
  const layout = mode === 'phone' ? 'phone' : 'print';
  const base = ACCENTS[g.category] ?? ACCENTS.default;
  const foot = (label) => `<footer class="foot"><span>${esc(g.title)}</span>${tpt ? `<span>${esc(label)}</span>` : `<a class="footlink" href="https://anywherelearning.co">${esc(label)}</a>`}</footer>`;

  // Pack into Letter pages, item by item, into two explicit columns. A long
  // section continues in the next column or page with a "continued" header.
  // render.mjs renders once, measures every header and item, then calls back
  // with the heights; the first pass just puts everything in one column.
  let pages = [[[...g.sections], []]]; let closingOwnPage = false;
  if (heights && layout === 'print') {
    const stream = g.sections.flatMap((s, si) => s.items.map((it, ii) => ({ si, ii })));
    const H = heights.sections;
    // Fill column after column; returns the columns and how many items were placed.
    const pack = (items, rooms) => {
      const cols = rooms.map(() => []); let c = 0, used = 0, frag = null, placed = 0;
      for (const { si, ii } of items) {
        const headFor = (ii) => (ii > 0 ? H[si].head - 30 : H[si].head); // a continued header has no art
        const need = (frag && frag.si === si ? 0 : headFor(ii)) + H[si].items[ii];
        if (used + need > rooms[c] && used > 0) { c += 1; used = 0; frag = null; if (c >= rooms.length) break; }
        if (!frag || frag.si !== si) { frag = { ...g.sections[si], si, items: [], cont: ii > 0 }; cols[c].push(frag); used += headFor(ii); }
        frag.items.push(g.sections[si].items[ii]); used += H[si].items[ii]; placed += 1;
      }
      return { cols, placed };
    };
    // Lay out every page; columns on non-last pages are capped at `cap` so
    // items can be spread evenly over the pages instead of piling on page 1.
    const colH = (items) => items.reduce((sum, { si, ii }, k) => sum + H[si].items[ii] + (k === 0 || items[k - 1].si !== si ? (ii > 0 ? H[si].head - 30 : H[si].head) : 0), 0);
    const layoutAll = (cap) => {
      const out = []; let rest = stream, own = false;
      while (rest.length) {
        const room = (out.length === 0 ? heights.page - heights.header : heights.page) - 4;
        if (pack(rest, [room - heights.closing, room - heights.closing]).placed === rest.length) {
          // Last page: level the two columns; prefer splitting between sections.
          let best = null;
          for (let k = 1; k < rest.length; k++) {
            const a = colH(rest.slice(0, k)), b = colH(rest.slice(k)), worst = Math.max(a, b);
            const mid = rest[k].si === rest[k - 1].si ? 150 : 0;
            if (worst <= room - heights.closing && (!best || worst + mid < best.score)) best = { k, score: worst + mid };
          }
          const split = best ? best.k : rest.length;
          out.push([pack(rest.slice(0, split), [Infinity]).cols[0], split < rest.length ? pack(rest.slice(split), [Infinity]).cols[0] : []]);
          rest = []; break;
        }
        const c = Math.min(room, cap);
        const { cols, placed } = pack(rest, [c, c]);
        if (!placed) return null;
        out.push(cols); rest = rest.slice(placed);
        if (!rest.length) own = true;
      }
      return { out, own };
    };
    const first = layoutAll(Infinity);
    let chosen = first;
    if (first.out.length > 1 && !first.own) {
      // Same fullness on every page: what share of the space the items need,
      // then the smallest column cap at or above that share that keeps the page count.
      const N = first.out.length;
      const need = colH(stream) + 30 * (N - 1) * 2;
      const space = 2 * (heights.page - heights.header) + 2 * heights.page * (N - 1) - 2 * heights.closing;
      let cap = heights.page * Math.min(1, need / space);
      for (; cap <= heights.page + 1; cap += 8) { const r = layoutAll(cap); if (r && r.out.length === N && !r.own) { chosen = r; break; } }
    }
    pages = chosen.out; closingOwnPage = chosen.own;
  }
  if (layout === 'phone') pages = [[g.sections, []]];

  const num = (s) => g.sections.findIndex((x) => x.name === s.name) + 1;
  const section = (s) => `
    <div class="lsec${s.cont ? ' lcont' : ''}">
      <div class="lsechead">${blaze(num(s), 'sm')}<h3>${esc(s.name)}${s.cont ? ' <span class="lcontl">continued</span>' : ''}</h3>${s.cont ? '' : art(s.art)}</div>
      <ul class="lchecks">${s.items.map((it) => `<li><span class="lbox"></span><span>${esc(it)}</span></li>`).join('')}</ul>
      <div class="lfill">${art(s.cont ? g.coverArt : s.art)}</div>
    </div>`;

  const header = `
  <header class="lhead">
    <div class="lhtext">
      <div class="eyebrow">Free printable checklist${g.ages ? ` &middot; ${esc(g.ages)}` : ''}</div>
      <h1>${esc(g.title)}</h1>
      <p class="tagline">${esc(g.tagline)}</p>
    </div>
    <div class="lcover">${art(g.coverArt)}</div>
  </header>`;

  const how = g.howToUse ? `<div class="box lhow"><div class="label">How to use this list</div><p>${esc(g.howToUse)}</p></div>` : '';
  const closing = tpt
    ? `<div class="lclose"><div class="lcta"><b>Want more?</b><p>Find the full real-world activity guides and more free checklists in my TPT store, Anywhere Learning Studio.</p></div>
       <div class="byline"><img src="${img(g.avatar)}" alt="Amelie"><p>Made by <b>Amelie Drouin</b>,<br>former teacher and homeschooling mom</p></div></div>`
    : `<div class="lclose"><a class="lcta" href="https://anywherelearning.co/free-guide"><b>Want a whole week of ideas?</b><p>Get the free 7-day guide to real-world learning: one simple activity a day, from a former teacher.</p><span class="ctaurl">anywherelearning.co/free-guide &rarr;</span></a>
       <div class="byline"><img src="${img(g.avatar)}" alt="Amelie"><p>Made by <b>Amelie Drouin</b>,<br>former teacher and homeschooling mom</p></div></div>`;
  const brand = `<div class="brand lbrand"><img src="${WORDMARK}" alt="Anywhere Learning"></div>`;

  const body = pages.map((secs, i) => {
    const last = i === pages.length - 1;
    return `
<section class="pg lpg${i === 0 ? ' lfirst' : ''}">
  ${contours()}
  ${i === 0 ? header : ''}
  <div class="lgrid">${secs.map((col) => `<div class="lcol">${col.map(section).join('')}</div>`).join('')}</div>
  ${last && !closingOwnPage ? `<div class="lend">${how}${closing}</div>` : ''}
  ${foot(tpt ? 'Anywhere Learning Studio' : 'anywherelearning.co')}
</section>`;
  }).join('') + (closingOwnPage ? `
<section class="pg lpg lclosepg">
  ${contours()}
  <div class="lend">${how}${closing}</div>${brand}
  ${foot(tpt ? 'Anywhere Learning Studio' : 'anywherelearning.co')}
</section>` : '');

  const extra = `
.lpg{display:flex;flex-direction:column}
.lhead{display:flex;align-items:center;gap:18px;position:relative}
.lhtext{flex:1}.lhead h1{font-weight:800;line-height:1;margin:8px 0 10px;font-size:calc(44px * var(--ls,1))}
.lhead .tagline{font-size:calc(17px * var(--ls,1));line-height:1.45}
.lcover{flex:none;width:calc(1.6in * var(--ls,1))}.lcover .bart{width:100%;display:block}
.lgrid{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start;margin-top:calc(var(--sp,1) * 16px)}
.lsec{background:var(--card);border:1px solid rgba(93,125,83,.16);border-top:4px solid var(--accent);border-radius:14px;padding:12px 16px 10px;margin-bottom:calc(var(--sp,1) * 12px);box-shadow:0 2px 10px -6px rgba(70,55,30,.25)}
.lsechead{display:flex;align-items:center;gap:10px;margin-bottom:6px;break-after:avoid}.lchecks li{break-inside:avoid}.lcontl{font:700 10px 'JetBrains Mono';letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin-left:6px}.lsechead h3{flex:1;font-size:calc(22px * var(--ls,1))}
.lsechead .bart{width:calc(56px * var(--ls,1));height:calc(56px * var(--ls,1));object-fit:contain;flex:none}
.lsechead .blaze.sm{width:28px;height:28px;border-radius:8px}.lsechead .blaze.sm span{font-size:15px}
.lchecks li{display:flex;gap:10px;align-items:flex-start;font-size:calc(15px * var(--ls,1));line-height:1.4;padding:calc(var(--sp,1) * 3px) 0;border-top:1px dashed rgba(93,125,83,.22)}.lchecks li:first-child{border-top:0}
.lbox{flex:none;width:17px;height:17px;border:2px solid var(--accent);border-radius:4px;background:#fff;margin-top:2px}
.lend{position:relative;display:grid;grid-template-columns:1.15fr 1fr;gap:16px;align-items:stretch;margin-top:calc(var(--sp,1) * 14px)}.lend .lhow{margin:0}.lhow p{font-size:calc(14.5px * var(--ls,1));line-height:1.5}
.lclose{position:relative;display:flex;flex-direction:column;gap:10px}
.lcta{flex:1;display:block;text-decoration:none;color:#fff;background:var(--accent);border-radius:16px;padding:14px 18px}
.lcta b{font:800 18px 'Bricolage Grotesque'}.lcta p{font-size:13.5px;line-height:1.45;margin-top:3px;color:#fff}.lcta .ctaurl{display:inline-block;margin-top:8px;font:700 12.5px 'JetBrains Mono';letter-spacing:.04em;color:#fff;text-decoration:underline;text-underline-offset:3px}.footlink{color:inherit;text-decoration:underline;text-underline-offset:2px}
.byline{display:flex;align-items:center;gap:10px;flex:none}.byline img{width:44px;height:44px;border-radius:50%;object-fit:cover;object-position:50% 35%;border:3px solid #fff;box-shadow:0 4px 12px -6px rgba(50,40,20,.5)}.byline p{font-size:12.5px;line-height:1.4;color:var(--muted)}.byline b{color:var(--forest)}
.lbrand{margin-top:calc(var(--sp,1) * 14px)}
.print .lpg{justify-content:flex-start!important;padding-top:.55in!important}
.print .lpg .lgrid{flex:1 1 auto!important;align-items:stretch}.print .lcol{display:flex;flex-direction:column}.print .lcol .lsec:last-child{flex:1;display:flex;flex-direction:column;margin-bottom:0}.lfill{display:none}.print .lcol .lsec:last-child .lfill{display:flex;flex:1;min-height:0;container-type:size;align-items:center;justify-content:center}.print .lfill .bart{max-height:100%;max-width:80%;height:auto;width:auto;object-fit:contain}@container (max-height: 95px){.lfill .bart{display:none}}
.lclosepg{justify-content:center!important}
.phone .lgrid{grid-template-columns:1fr}.phone .lhead{flex-direction:column-reverse;text-align:center}.phone .lcover{width:1.4in}.phone .lend{grid-template-columns:1fr}.phone .lhead h1{font-size:36px}
.bw .lsec{border:1.5px solid #000;border-top-width:4px;box-shadow:none;background:#fff}.bw .lbox{border-color:#000}.bw .lcta{background:#fff;color:#000;border:2px solid #000}.bw .lcta p,.bw .lcta .ctaurl{color:#000}.bw .lchecks li{border-top-color:#999}.bw .byline img{filter:grayscale(1)}`;

  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(g.title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=DM+Sans:ital,wght@0,400;0,500;0,700;1,400&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
<style>${css(layout, base.accent, base.soft, bw, base.paper)}${extra}</style></head>
<body class="${layout}${bw ? ' bw' : ''}" style="--ls:${scale}">${body}</body></html>`;
}
