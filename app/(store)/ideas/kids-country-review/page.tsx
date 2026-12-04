import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import CourseSignup from '@/components/course/CourseSignup';
import OpenDetailsLink from '@/components/ideas/OpenDetailsLink';
import {
  CR,
  CR_URL,
  CR_PDF_PATH,
  CR_PDF_BW_PATH,
  CR_PUBLISHED,
  CATEGORIES,
  CATEGORY_PROMPTS,
  COUNTRIES,
  HOW_TO,
  AGES,
  WHAT_IT_BUILDS,
  FAQ,
  total,
} from '@/lib/country-reviews';

// Open linkable asset (Dec 2026): real reviews + a free blank scorecard, no
// email form on purpose. See the note at the top of lib/country-reviews.ts.

// Hosted on Blob: Vercel's bot challenge blocks Facebook from fetching new
// images on anywherelearning.co (see the free-guide card, Nov 2026).
const OG_IMAGE = 'https://xkj3tzlgu6ylgllk.public.blob.vercel-storage.com/og/kids-country-review-og.jpg';
const ACCENT = '#c4836a';
// Passport look (Amelie picked mockup A, Dec 4 2026): forest cover, gold ink,
// paper pages, rubber stamps. Fonts come from app/layout.tsx.
const FOREST = '#2f4a33';
const GOLD = '#d6aa5e';
const CREAM = '#f6e7c8';
const PAPER = '#fffaf0';
const PLATE = { fontFamily: 'var(--font-plate)' } as const;
const MONO = { fontFamily: 'var(--font-catalog)' } as const;
const POSTCARDS: Record<string, { src: string; alt: string }> = {
  'costa-rica': { src: '/images/country-review/postcard-costa-rica.jpg', alt: 'Brother and sister walking a wooden boardwalk through the Costa Rican jungle' },
  'el-salvador': { src: '/images/country-review/postcard-el-salvador.jpg', alt: 'Brother and sister in helmets and harnesses before a zipline in El Salvador' },
};
const STAMP_INK = ['#c4836a', '#3d5c3b', '#8b5e9b', '#b5803e'];
const STAMP_TILT = [-10, 7, -3, 4];
// Two stamps up top, the third tucked lower and to the side, like the mockup.
const STAMP_OFFSET = [
  { top: 0, left: 0 },
  { top: 28, left: 0 },
  { top: -18, left: 70 },
  { top: 10, left: 0 },
];

export const metadata: Metadata = {
  title: { absolute: CR.seoTitle },
  description: CR.metaDescription,
  alternates: { canonical: CR_URL },
  openGraph: {
    title: CR.seoTitle,
    description: CR.metaDescription,
    url: CR_URL,
    type: 'article',
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: CR.title }],
  },
  twitter: {
    card: 'summary_large_image',
    title: CR.seoTitle,
    description: CR.metaDescription,
    images: [OG_IMAGE],
  },
};

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
/** The two kids' totals averaged, for the stamps (one number reads better than two). */
const kidsAvg = (c: (typeof COUNTRIES)[number]) => {
  const a = (total(c.son.scores) + total(c.daughter.scores)) / 2;
  return Number.isInteger(a) ? String(a) : (Math.round(a * 10) / 10).toFixed(1);
};

export default function KidsCountryReviewPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${CR_URL}#webpage`,
    url: CR_URL,
    headline: CR.title,
    description: CR.metaDescription,
    inLanguage: 'en',
    isAccessibleForFree: true,
    isPartOf: { '@id': 'https://anywherelearning.co/#website' },
    publisher: { '@id': 'https://anywherelearning.co/#organization' },
    author: {
      '@type': 'Person',
      '@id': 'https://anywherelearning.co/about#amelie',
      name: 'Amelie',
      url: 'https://anywherelearning.co/about',
      jobTitle: 'Former classroom teacher (B.Ed, M.Ed)',
    },
    datePublished: CR_PUBLISHED,
    dateModified: CR_PUBLISHED,
    image: OG_IMAGE,
    about: COUNTRIES.map((c) => ({ '@type': 'Country', name: c.country })),
    hasPart: [
      {
        '@type': 'DigitalDocument',
        name: 'Kids travel scorecard with prompts (two-sided PDF, color)',
        encodingFormat: 'application/pdf',
        isAccessibleForFree: true,
        url: `https://anywherelearning.co${CR_PDF_PATH}`,
      },
      {
        '@type': 'DigitalDocument',
        name: 'Kids travel scorecard with prompts (two-sided PDF, black and white)',
        encodingFormat: 'application/pdf',
        isAccessibleForFree: true,
        url: `https://anywherelearning.co${CR_PDF_BW_PATH}`,
      },
    ],
  };

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Ideas', item: 'https://anywherelearning.co/ideas' },
      { '@type': 'ListItem', position: 2, name: CR.title, item: CR_URL },
    ],
  };

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  const columns = COUNTRIES.flatMap((c) => [
    { country: c.country, who: 'Son', scores: c.son.scores },
    { country: c.country, who: 'Daughter', scores: c.daughter.scores },
  ]);

  const card = 'rounded-2xl border-2 border-dashed border-[#d9ccb2]';
  const h2 = 'text-[clamp(1.75rem,3.6vw,2.5rem)] font-extrabold tracking-tight text-[#2b2a27] leading-[1.1]';

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />

      <main className="min-h-screen bg-[#f3eee4]" style={{ backgroundImage: 'radial-gradient(rgba(139,115,85,.13) 1px, transparent 1.2px)', backgroundSize: '18px 18px' }}>
        {/* ── Passport cover ── */}
        <header className="relative overflow-hidden pb-28 md:pb-32" style={{ background: FOREST, color: CREAM }}>
          <div aria-hidden="true" className="pointer-events-none absolute inset-3 md:inset-5 rounded-[18px] border-2" style={{ borderColor: 'rgba(214,170,94,.45)' }} />
          <div className="relative mx-auto max-w-[1100px] px-6 md:px-12 pt-8 md:pt-10">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2.5 text-[13px]" style={{ color: 'rgba(246,231,200,.7)' }}>
              <Link href="/ideas" className="no-underline hover:underline" style={{ color: 'rgba(246,231,200,.85)' }}>
                All idea lists
              </Link>
              <span aria-hidden="true">&rsaquo;</span>
              <span aria-current="page">Kids rate the countries</span>
            </nav>
            <div className="mt-8 md:mt-10 grid md:grid-cols-[1fr_220px] gap-8 items-start">
              <div>
                <p className="text-[12.5px] font-bold uppercase tracking-[0.2em] m-0" style={{ ...MONO, color: GOLD }}>
                  Free printable &middot; Ages 6 to 14
                </p>
                <h1 className="mt-4 text-[clamp(2.2rem,5vw,3.5rem)] font-extrabold leading-[1.02] tracking-tight text-balance" style={{ ...PLATE, color: CREAM }}>
                  {CR.title}
                </h1>
                <p id="page-intro" className="mt-5 max-w-[640px] text-[17.5px] leading-[1.6]" style={{ color: '#e8dcc2' }}>
                  {CR.intro}
                </p>
                <p className="mt-4 text-[13px]" style={{ color: 'rgba(246,231,200,.75)' }}>
                  By{' '}
                  <Link href="/about" className="font-semibold underline" style={{ color: CREAM }}>
                    Amelie
                  </Link>
                  , B.Ed, M.Ed, former classroom teacher and travelling mom &middot; December 2026
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <a
                    href={CR_PDF_PATH}
                    className="inline-flex items-center rounded-full px-6 py-3.5 text-[15.5px] font-bold no-underline transition-transform hover:-translate-y-0.5"
                    style={{ background: GOLD, color: FOREST }}
                  >
                    Download the free scorecard
                  </a>
                  <a
                    href={CR_PDF_BW_PATH}
                    className="inline-flex items-center rounded-full border-2 px-6 py-3 text-[15px] font-bold no-underline transition-colors hover:bg-white/10"
                    style={{ borderColor: GOLD, color: CREAM }}
                  >
                    Black and white version
                  </a>
                </div>
              </div>
              <div
                aria-hidden="true"
                className="hidden md:grid h-[210px] w-[210px] place-items-center rounded-full border-[3px] text-center text-[14px] font-bold leading-[1.6] tracking-[0.3em]"
                style={{ ...MONO, borderColor: 'rgba(214,170,94,.75)', color: GOLD }}
              >
                TRAVEL
                <br />
                SCORE
                <br />
                CARD
              </div>
            </div>
          </div>
        </header>

        {/* ── Open passport: photo page + stamps page ── */}
        <section aria-label="Our scores so far" className="relative mx-auto -mt-20 md:-mt-24 max-w-[1100px] px-4 md:px-6">
          <div className="relative grid md:grid-cols-2 rounded-2xl shadow-[0_30px_60px_-30px_rgba(0,0,0,0.45)]" style={{ background: PAPER }}>
            <div aria-hidden="true" className="hidden md:block absolute left-1/2 top-0 bottom-0 w-[2px]" style={{ background: 'repeating-linear-gradient(#d9ccb2 0 8px, transparent 8px 14px)' }} />
            <div className="p-5 md:p-9">
              <div className="relative aspect-[4/3] overflow-hidden rounded-md">
                <Image
                  src={COUNTRIES[0].photo}
                  alt={COUNTRIES[0].photoAlt}
                  fill
                  sizes="(min-width: 768px) 480px, 100vw"
                  className="object-cover"
                  style={{ objectPosition: COUNTRIES[0].photoPosition }}
                  priority
                />
              </div>
              <p className="mt-3 text-[15px] italic text-[#6b6152] m-0">Panama, November 2025. The first country they scored.</p>
            </div>
            <div className="p-5 md:p-9 flex flex-col">
              <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-[#8a8170] m-0" style={MONO}>
                Our stamps so far &middot; the kids&rsquo; average out of 100
              </p>
              {/* Scattered like stamps on a passport page (Amelie preferred it to a neat row). */}
              <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-x-5 max-w-[420px]">
                {COUNTRIES.map((c, i) => (
                  <OpenDetailsLink
                    key={c.key}
                    targetId="reviews"
                    className={`grid h-[128px] w-[128px] sm:h-[156px] sm:w-[156px] place-items-center rounded-full border-[4px] border-double text-center no-underline transition-transform hover:scale-105`}
                    style={{ ...MONO, color: STAMP_INK[i % STAMP_INK.length], borderColor: STAMP_INK[i % STAMP_INK.length], rotate: `${STAMP_TILT[i % STAMP_TILT.length]}deg`, marginTop: STAMP_OFFSET[i % STAMP_OFFSET.length].top, marginLeft: STAMP_OFFSET[i % STAMP_OFFSET.length].left }}
                  >
                    <span>
                      <span className="block text-[10.5px] sm:text-[12px] font-bold tracking-[0.14em]">{c.country.toUpperCase()}</span>
                      <span className="block my-0.5 text-[30px] sm:text-[38px] font-extrabold leading-none" style={PLATE}>
                        {kidsAvg(c)}
                      </span>
                      <span className="block text-[8.5px] sm:text-[9.5px] tracking-[0.14em]">/ 100</span>
                    </span>
                  </OpenDetailsLink>
                ))}
              </div>
              <OpenDetailsLink targetId="reviews" className="mt-auto pt-5 text-[14.5px] font-semibold no-underline hover:underline" style={{ color: FOREST }}>
                Read their reviews and every score &darr;
              </OpenDetailsLink>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-[1100px] px-4 md:px-6 pt-12 pb-16 space-y-14">
          {/* Passport ID page: the definition, with a machine-readable line under it */}
          <section id="summary" className="overflow-hidden rounded-2xl border border-[#e6dcc7] shadow-[0_18px_40px_-28px_rgba(0,0,0,0.4)]" style={{ background: PAPER }}>
            <div className="grid gap-5 p-6 md:grid-cols-[150px_1fr] md:p-8 items-center">
              <div
                aria-hidden="true"
                className="mx-auto grid h-[120px] w-[120px] place-items-center rounded-full border-[3px] border-double text-center text-[15px] font-bold leading-[1.4] tracking-[0.18em]"
                style={{ ...MONO, color: FOREST, borderColor: GOLD, rotate: '-6deg' }}
              >
                IN
                <br />
                SHORT
              </div>
              <p className="text-[17.5px] leading-[1.7] text-[#3a3833] m-0">{CR.summary}</p>
            </div>
            <p
              aria-hidden="true"
              className="m-0 overflow-hidden whitespace-nowrap px-6 py-3 text-[13px] tracking-[0.25em] md:px-8"
              style={{ ...MONO, background: '#efe6d2', color: '#8a7e66' }}
            >
              P&lt;KIDS&lt;RATE&lt;THE&lt;COUNTRIES&lt;&lt;SCORE&lt;OUT&lt;OF&lt;100&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;
            </p>
          </section>

          <section id="reviews" aria-labelledby="reviews-h" className="scroll-mt-28">
            {/* Collapsed by default (Amelie, Dec 2026): the reviews and the
                scoreboard are optional reading. Still in the HTML for Google. */}
            <details className={`group ${card}`} style={{ background: PAPER }}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 md:p-7 [&::-webkit-details-marker]:hidden">
                <span>
                  <span id="reviews-h" className="block text-[clamp(1.5rem,3vw,2rem)] font-extrabold tracking-tight text-[#2b2a27]" style={PLATE}>
                    Read their reviews
                  </span>
                  <span className="mt-1 block text-[15px] leading-[1.55] text-[#6b6152]">
                    Their scores for Panama, Costa Rica and El Salvador, and the reasons behind them (translated from French).
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full transition-transform group-open:rotate-180"
                  style={{ background: FOREST, color: GOLD }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </span>
              </summary>
              <div className="space-y-8 border-t-2 border-dashed border-[#e6dcc7] p-4 md:p-7">
                <div aria-labelledby="scoreboard">
                  <h3 id="scoreboard" className="text-[clamp(1.3rem,2.6vw,1.7rem)] font-extrabold tracking-tight mb-1" style={PLATE}>
                    The scoreboard
                  </h3>
                  <p className="text-[15px] text-[#6b6152] mb-4">Three countries, two kids, same ten categories. Out of 10 each.</p>
                  <div className="overflow-x-auto rounded-xl border border-[#e6dcc7] bg-white">
                    <table className="w-full min-w-[640px] border-collapse text-[14.5px]">
                      <caption className="sr-only">Scores out of 10 per category, by country and by child</caption>
                      <thead>
                        <tr style={{ background: FOREST, color: CREAM }}>
                          <th scope="col" className="px-3 py-2 text-left font-semibold" rowSpan={2} style={{ color: GOLD }}>
                            Category
                          </th>
                          {COUNTRIES.map((c) => (
                            <th key={c.key} scope="colgroup" colSpan={2} className="px-3 pt-2 text-center font-semibold">
                              {c.country}
                            </th>
                          ))}
                        </tr>
                        <tr className="text-[12.5px]" style={{ background: FOREST, color: 'rgba(246,231,200,.7)' }}>
                          {columns.map((col) => (
                            <th key={col.country + col.who} scope="col" className="px-2 pb-2 text-center font-medium">
                              {col.who}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {CATEGORIES.map((cat, i) => (
                          <tr key={cat} className="border-t border-[#f0ebe0]">
                            <th scope="row" className="px-3 py-2 text-left font-medium text-[#3a3833]">
                              {cat}
                            </th>
                            {columns.map((col) => (
                              <td key={col.country + col.who} className="px-2 py-2 text-center tabular-nums text-[#3a3833]">
                                {fmt(col.scores[i])}
                              </td>
                            ))}
                          </tr>
                        ))}
                        <tr className="border-t-2 border-[#e6dcc7]" style={{ background: '#fbf3dc' }}>
                          <th scope="row" className="px-3 py-2.5 text-left font-bold text-[#2b2a27]">
                            Total /100
                          </th>
                          {columns.map((col) => (
                            <td key={col.country + col.who} className="px-2 py-2.5 text-center font-bold tabular-nums" style={{ color: ACCENT }}>
                              {fmt(total(col.scores))}
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
                {COUNTRIES.map((c, ci) => (
                  <article key={c.key} className="overflow-hidden rounded-xl border border-[#e6dcc7] bg-white">
                    <div className="relative aspect-[4/3] sm:aspect-[16/9]">
                      <Image
                        src={c.photo}
                        alt={c.photoAlt}
                        fill
                        sizes="(min-width: 1100px) 1000px, 100vw"
                        className="object-cover"
                        style={{ objectPosition: c.photoPosition }}
                      />
                      <span
                        aria-hidden="true"
                        className={`absolute right-4 top-4 grid h-[96px] w-[96px] place-items-center rounded-full border-[3px] border-double text-center`}
                        style={{ ...MONO, background: 'rgba(255,250,240,.92)', color: STAMP_INK[ci % STAMP_INK.length], borderColor: STAMP_INK[ci % STAMP_INK.length], rotate: `${STAMP_TILT[ci % STAMP_TILT.length]}deg` }}
                      >
                        <span className="text-[10px] font-bold tracking-[0.12em] leading-tight">
                          {c.country.toUpperCase()}
                          <span className="block text-[17px] font-extrabold" style={PLATE}>
                            {kidsAvg(c)}
                          </span>
                        </span>
                      </span>
                    </div>
                    <div className="p-5 md:p-6">
                      <h3 className="text-[26px] font-extrabold tracking-tight mb-0.5" style={PLATE}>
                        {c.country}
                      </h3>
                      <p className="text-[13.5px] text-[#8a8170] mb-4">
                        {c.stay} &middot; Son {fmt(total(c.son.scores))}/100 &middot; Daughter {fmt(total(c.daughter.scores))}/100
                      </p>
                      {[c.son, c.daughter].map((kid) => (
                        <div key={kid.who} className="mb-4 last:mb-0">
                          <p className="text-[11.5px] font-bold uppercase tracking-[0.16em] mb-2" style={{ ...MONO, color: ACCENT }}>
                            {kid.who}
                          </p>
                          <ul className="space-y-2 m-0 p-0 list-none">
                            {kid.quotes.map((q) => (
                              <li key={q.category} className="text-[15px] leading-[1.55] text-[#3a3833]">
                                <span className="font-semibold">
                                  {q.category} {fmt(q.score)}/10.
                                </span>{' '}
                                {q.text}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
                <p className="text-[14.5px] text-[#8a8170] text-center m-0">
                  We&rsquo;re on the road again this winter. New countries get added here after we&rsquo;ve left them.
                </p>
              </div>
            </details>
          </section>

          <section aria-labelledby="how">
            <h2 id="how" className={`${h2} mb-6`} style={PLATE}>
              How to do it with your kids
            </h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {HOW_TO.map((h, i) => {
                const ink = STAMP_INK[i % STAMP_INK.length];
                return (
                  <div
                    key={h.label}
                    className="rounded-xl border border-[#e6dcc7] p-5 shadow-[0_14px_30px_-22px_rgba(0,0,0,0.45)] transition-transform hover:rotate-0"
                    style={{ background: PAPER, rotate: `${[-1.5, 1.2, -0.8, 1.5][i % 4]}deg` }}
                  >
                    <span
                      className="inline-block rounded-md border-[3px] border-double px-3 py-1 text-[12px] font-bold tracking-[0.16em]"
                      style={{ ...MONO, color: ink, borderColor: ink, rotate: `${[-4, 3, -2, 5][i % 4]}deg` }}
                    >
                      STEP {String(i + 1).padStart(2, '0')}
                    </span>
                    <h3 className="mt-4 text-[18px] font-extrabold tracking-tight text-[#2b2a27] mb-1" style={PLATE}>
                      {h.label}
                    </h3>
                    <p className="text-[14.5px] leading-[1.55] text-[#5d574c] m-0">{h.text}</p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Postcards: the other two countries, so the page isn't all text */}
          <section aria-label="Postcards from the trip" className="grid gap-8 py-2 sm:grid-cols-2">
            {COUNTRIES.slice(1).map((c, i) => {
              // Different photos from the review cards (Amelie, Dec 2026)
              const pc = POSTCARDS[c.key];
              return (
              <figure
                key={c.key}
                className="relative m-0 bg-white p-3 pb-12 shadow-[0_24px_44px_-26px_rgba(0,0,0,0.55)]"
                style={{ rotate: `${i % 2 ? 2 : -2}deg` }}
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image src={pc.src} alt={pc.alt} fill sizes="(min-width: 640px) 520px, 100vw" className="object-cover" />
                </div>
                <figcaption className="absolute bottom-3 left-4 text-[16px] italic text-[#5d574c]">
                  Greetings from {c.country}
                </figcaption>
                <OpenDetailsLink
                  targetId="reviews"
                  className="absolute -top-4 -right-3 grid h-[86px] w-[86px] place-items-center rounded-full border-[3px] border-double text-center no-underline"
                  style={{ ...MONO, background: PAPER, color: STAMP_INK[(i + 1) % STAMP_INK.length], borderColor: STAMP_INK[(i + 1) % STAMP_INK.length], rotate: `${i % 2 ? 9 : -8}deg` }}
                >
                  <span className="text-[9px] font-bold tracking-[0.12em] leading-tight">
                    {c.country.toUpperCase()}
                    <span className="block text-[20px] font-extrabold" style={PLATE}>
                      {kidsAvg(c)}
                    </span>
                  </span>
                </OpenDetailsLink>
              </figure>
              );
            })}
          </section>

          <section aria-labelledby="cats">
            <h2 id="cats" className={`${h2} mb-2`} style={PLATE}>
              The ten categories, with prompts
            </h2>
            <p className="text-[16px] leading-[1.6] text-[#5d574c] mb-5 max-w-[820px]">
              These are the ones our family uses. Add, remove or change any of them to fit your trip and your kids:
              swap beaches for ski hills or lakes, add a category like playgrounds, museums or wildlife spotting, or drop
              one that doesn&rsquo;t apply. Keep ten and the total stays out of 100; with fewer or more, just score out of
              ten times the number of categories.
            </p>
            <ol className="grid gap-3 sm:grid-cols-2 m-0 p-0 list-none">
              {CATEGORIES.map((c, i) => (
                <li key={c} className="flex overflow-hidden rounded-xl bg-white border border-[#e6dcc7] shadow-[0_10px_24px_-20px_rgba(0,0,0,0.5)]">
                  <span
                    aria-hidden="true"
                    className="relative flex w-[62px] shrink-0 flex-col items-center justify-center gap-2"
                    style={{ ...MONO, background: STAMP_INK[i % STAMP_INK.length], color: '#fffaf0' }}
                  >
                    <span className="h-3 w-3 rounded-full border-2 border-white/80" style={{ background: '#f3eee4' }} />
                    <span className="text-[18px] font-bold">{String(i + 1).padStart(2, '0')}</span>
                  </span>
                  <span className="p-4">
                    <span className="block text-[16px] font-semibold text-[#2b2a27]">{c}</span>
                    <span className="block text-[14.5px] leading-[1.55] text-[#5d574c] mt-0.5">{CATEGORY_PROMPTS[c]}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="ages" className="rounded-2xl p-6 md:p-9 border border-[#d5dfcc]" style={{ background: '#e6eddf' }}>
            <h2 id="ages" className="text-[clamp(1.5rem,3vw,2.1rem)] font-extrabold tracking-tight mb-5 text-[#2b2a27]" style={PLATE}>
              At every age
            </h2>
            <div className="grid gap-4 md:grid-cols-3">
              {AGES.map((a, i) => (
                <div
                  key={a.ages}
                  className="rounded-xl bg-white p-5 shadow-[0_12px_26px_-22px_rgba(0,0,0,0.5)]"
                  style={{ borderTop: `5px solid ${STAMP_INK[i % STAMP_INK.length]}` }}
                >
                  <p className="text-[12px] font-bold uppercase tracking-[0.16em] mb-2 m-0" style={{ ...MONO, color: STAMP_INK[i % STAMP_INK.length] }}>
                    {a.ages}
                  </p>
                  <p className="text-[15px] leading-[1.6] m-0 text-[#3a3833]">{a.text}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[15px] m-0 text-[#3a3833]">
              No big trip planned? It works just as well for a weekend away, a new town, a campground or a museum.{' '}
              <a href={CR_PDF_PATH} className="font-bold underline" style={{ color: FOREST }}>
                Get the free scorecard
              </a>
              , two sides with prompts, in color or{' '}
              <a href={CR_PDF_BW_PATH} className="font-bold underline" style={{ color: FOREST }}>
                black and white
              </a>
              , no sign-up.
            </p>
          </section>

          <section aria-labelledby="builds" className={`${card} p-6 md:p-8`} style={{ background: PAPER }}>
            <h2 id="builds" className="text-[clamp(1.4rem,2.8vw,1.9rem)] font-extrabold tracking-tight mb-4" style={PLATE}>
              What a scorecard quietly teaches
            </h2>
            <ul className="grid gap-3 md:grid-cols-2 m-0 p-0 list-none">
              {WHAT_IT_BUILDS.map((w) => (
                <li key={w} className="flex gap-3 text-[15.5px] leading-[1.6] text-[#3a3833]">
                  <span aria-hidden="true" className="mt-[7px] h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: GOLD }} />
                  <span>{w}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-[15.5px] leading-[1.6] text-[#3a3833] m-0">
              More on learning on the road in our{' '}
              <Link href="/guides/worldschooling-guide" className="font-semibold underline" style={{ color: FOREST }}>
                worldschooling guide
              </Link>{' '}
              and in{' '}
              <Link href="/blog/worldschooling-el-salvador" className="font-semibold underline" style={{ color: FOREST }}>
                our month of worldschooling in El Salvador
              </Link>
              .
            </p>
          </section>

          {/* Optional, never a gate: the scorecard stays one click, no email. */}
          <section aria-labelledby="course" className="rounded-2xl p-6 md:p-9 text-center" style={{ background: '#fbf3dc', border: `2px solid ${GOLD}` }}>
            <p className="text-[12px] font-bold uppercase tracking-[0.18em] mb-2 m-0" style={{ ...MONO, color: ACCENT }}>
              Want more projects like this?
            </p>
            <h2 id="course" className="text-[clamp(1.5rem,3vw,2.1rem)] font-extrabold tracking-tight text-[#2b2a27] mb-2" style={PLATE}>
              Real-World Learning in 5 Days
            </h2>
            <p className="mx-auto max-w-[52ch] text-[15.5px] leading-[1.6] text-[#5d574c] mb-5">
              A free email course from a former teacher of fifteen years: five short emails that show you the learning
              already hiding in your ordinary week, at home or on the road.
            </p>
            <div className="mx-auto max-w-[480px] text-left">
              <CourseSignup id="country-review" />
            </div>
          </section>

          <section aria-labelledby="faq">
            <h2 id="faq" className={`${h2} mb-5`} style={PLATE}>
              Questions parents ask
            </h2>
            <div className="space-y-3">
              {FAQ.map((f) => (
                <details key={f.q} className="rounded-2xl bg-white border border-[#e6dcc7] p-5">
                  <summary className="cursor-pointer text-[16px] font-semibold text-[#2b2a27]">{f.q}</summary>
                  <p className="mt-3 text-[15px] leading-[1.6] text-[#5d574c] m-0">{f.a}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="text-center text-[14.5px] leading-[1.6] text-[#5d574c]">
            <p className="m-0">
              Using the scorecard with your family, a co-op or on your blog? You are welcome to share it or link to this page:
              <br />
              <span className="font-semibold [overflow-wrap:anywhere]" style={{ color: FOREST }}>{CR_URL}</span>
            </p>
          </section>
        </div>
      </main>
    </>
  );
}
