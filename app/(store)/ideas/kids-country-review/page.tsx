import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import CourseSignup from '@/components/course/CourseSignup';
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

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />

      <main className="min-h-screen bg-[#F4EFE8]">
        <div className="mx-auto max-w-[980px] px-6">
          <nav aria-label="Breadcrumb" className="pt-6 flex items-center gap-2.5 text-[13px] text-gray-500">
            <Link href="/ideas" className="hover:text-[#3d5c3b] transition-colors no-underline text-gray-600">
              All idea lists
            </Link>
            <span className="text-[#C9C5B7]" aria-hidden="true">&rsaquo;</span>
            <span aria-current="page" className="text-gray-500 truncate max-w-[300px]">
              Kids rate the countries
            </span>
          </nav>
        </div>

        <header className="pt-8 md:pt-10 pb-8">
          <div className="mx-auto max-w-[920px] px-6 text-center">
            <span className="inline-block text-[12px] font-semibold uppercase tracking-[0.18em] mb-5" style={{ color: ACCENT }}>
              Real reviews &middot; Free scorecard &middot; Ages 6 to 14
            </span>
            <h1 className="font-display text-[clamp(2.1rem,4.6vw,3.4rem)] leading-[1.08] tracking-tight text-balance">
              {CR.title}
            </h1>
            <p id="page-intro" className="mt-5 max-w-[720px] mx-auto text-[17px] leading-[1.6] text-gray-600 text-balance">
              {CR.intro}
            </p>
            <p className="mt-4 text-[13px] text-gray-500">
              By{' '}
              <Link href="/about" className="font-medium text-[#3d5c3b] hover:underline">
                Amelie
              </Link>
              , B.Ed, M.Ed, former classroom teacher and travelling mom &middot; December 2026
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a
                href={CR_PDF_PATH}
                className="inline-flex items-center rounded-full bg-[#588157] px-6 py-3 text-[15px] font-semibold text-white no-underline hover:bg-[#3d5c3b] transition-colors"
              >
                Download the free scorecard
              </a>
              <a
                href={CR_PDF_BW_PATH}
                className="inline-flex items-center rounded-full border border-[#588157] px-6 py-3 text-[15px] font-semibold text-[#3d5c3b] no-underline hover:bg-white transition-colors"
              >
                Black and white version
              </a>
              <a
                href="#reviews"
                className="inline-flex items-center rounded-full border border-[#588157] px-6 py-3 text-[15px] font-semibold text-[#3d5c3b] no-underline hover:bg-white transition-colors"
              >
                Read their reviews
              </a>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[920px] px-6 pb-16 space-y-12">
          <section id="summary" className="rounded-2xl bg-white border border-[#e8e5de] p-6 md:p-7">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] mb-2" style={{ color: ACCENT }}>
              In short
            </p>
            <p className="text-[17px] leading-[1.65] text-[#3a3833] m-0">{CR.summary}</p>
          </section>

          <section id="reviews" aria-labelledby="reviews-h">
            {/* Collapsed by default (Amelie, Dec 2026): the reviews are optional
                reading, the scorecard is the point. Still in the HTML for Google. */}
            <details className="group rounded-2xl bg-white border border-[#e8e5de]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 md:p-6 [&::-webkit-details-marker]:hidden">
                <span>
                  <span id="reviews-h" className="block font-display text-[clamp(1.5rem,3vw,2rem)] tracking-tight text-[#2f2d29]">
                    Read their reviews
                  </span>
                  <span className="mt-1 block text-[15px] leading-[1.55] text-gray-600">
                    Their scores for Panama, Costa Rica and El Salvador, and the reasons behind them (translated from French).
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#e8e5de] text-[#3d5c3b] transition-transform group-open:rotate-180"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </span>
              </summary>
              <div className="space-y-8 border-t border-[#f0ede6] p-4 md:p-6">
          <div aria-labelledby="scoreboard">
            <h3 id="scoreboard" className="font-display text-[clamp(1.4rem,3vw,1.9rem)] tracking-tight mb-2">
              The scoreboard
            </h3>
            <p className="text-[16px] leading-[1.6] text-gray-600 mb-5">
              Three countries, two kids, same ten categories. Out of 10 each.
            </p>
            <div className="overflow-x-auto rounded-2xl border border-[#e8e5de] bg-white">
              <table className="w-full min-w-[640px] border-collapse text-[14.5px]">
                <caption className="sr-only">Scores out of 10 per category, by country and by child</caption>
                <thead>
                  <tr className="bg-[#F2EFE4]">
                    <th scope="col" className="px-3 py-2 text-left font-semibold text-[#3d5c3b]" rowSpan={2}>
                      Category
                    </th>
                    {COUNTRIES.map((c) => (
                      <th key={c.key} scope="colgroup" colSpan={2} className="px-3 pt-2 text-center font-semibold text-[#2f2d29]">
                        {c.country}
                      </th>
                    ))}
                  </tr>
                  <tr className="bg-[#F2EFE4] text-[12.5px] text-gray-500">
                    {columns.map((col) => (
                      <th key={col.country + col.who} scope="col" className="px-2 pb-2 text-center font-medium">
                        {col.who}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {CATEGORIES.map((cat, i) => (
                    <tr key={cat} className="border-t border-[#f0ede6]">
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
                  <tr className="border-t-2 border-[#e8e5de] bg-[#FBF8F2]">
                    <th scope="row" className="px-3 py-2.5 text-left font-semibold text-[#2f2d29]">
                      Total /100
                    </th>
                    {columns.map((col) => (
                      <td key={col.country + col.who} className="px-2 py-2.5 text-center font-semibold tabular-nums" style={{ color: ACCENT }}>
                        {fmt(total(col.scores))}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
            {COUNTRIES.map((c) => (
              <article key={c.key} className="rounded-2xl bg-white border border-[#e8e5de] overflow-hidden">
                <div>
                  <div className="relative aspect-[4/3] sm:aspect-[16/9]">
                    <Image
                      src={c.photo}
                      alt={c.photoAlt}
                      fill
                      sizes="(min-width: 920px) 872px, 100vw"
                      className="object-cover"
                      style={{ objectPosition: c.photoPosition }}
                    />
                  </div>
                  <div className="p-5 md:p-6">
                    <h3 className="font-display text-[28px] tracking-tight mb-0.5">{c.country}</h3>
                    <p className="text-[13.5px] text-gray-500 mb-4">
                      {c.stay} &middot; Son {fmt(total(c.son.scores))}/100 &middot; Daughter {fmt(total(c.daughter.scores))}/100
                    </p>
                    {[c.son, c.daughter].map((kid) => (
                      <div key={kid.who} className="mb-4 last:mb-0">
                        <p className="text-[12px] font-semibold uppercase tracking-[0.14em] mb-2" style={{ color: ACCENT }}>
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
                </div>
              </article>
            ))}
            <p className="text-[14.5px] text-gray-500 text-center m-0">
              We&rsquo;re on the road again this winter. New countries get added here after we&rsquo;ve left them.
            </p>
              </div>
            </details>
          </section>

          <section aria-labelledby="how">
            <h2 id="how" className="font-display text-[clamp(1.75rem,3.5vw,2.4rem)] tracking-tight mb-5">
              How to do it with your kids
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {HOW_TO.map((h, i) => (
                <div key={h.label} className="rounded-2xl bg-white border border-[#e8e5de] p-5">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.14em] mb-1" style={{ color: ACCENT }}>
                    Step {i + 1}
                  </p>
                  <h3 className="text-[18px] font-semibold text-[#2f2d29] mb-1">{h.label}</h3>
                  <p className="text-[15px] leading-[1.6] text-gray-600 m-0">{h.text}</p>
                </div>
              ))}
            </div>
            <h3 className="mt-8 mb-2 text-[19px] font-semibold text-[#2f2d29]">The ten categories, with prompts</h3>
            <p className="text-[15px] leading-[1.6] text-gray-600 mb-4">
              These are the ones our family uses. Add, remove or change any of them to fit your trip and your kids:
              swap beaches for ski hills or lakes, add a category like playgrounds, museums or wildlife spotting, or drop
              one that doesn&rsquo;t apply. Keep ten and the total stays out of 100; with fewer or more, just score out of
              ten times the number of categories.
            </p>
            <ol className="grid gap-3 sm:grid-cols-2 m-0 p-0 list-none">
              {CATEGORIES.map((c, i) => (
                <li key={c} className="rounded-2xl bg-white border border-[#e8e5de] p-4">
                  <p className="text-[15.5px] font-semibold text-[#2f2d29] m-0">
                    {i + 1}. {c}
                  </p>
                  <p className="text-[14.5px] leading-[1.55] text-gray-600 mt-1 mb-0">{CATEGORY_PROMPTS[c]}</p>
                </li>
              ))}
            </ol>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {AGES.map((a) => (
                <div key={a.ages} className="rounded-2xl bg-[#F2EFE4] p-5">
                  <p className="text-[15px] font-semibold text-[#2f2d29] mb-1">{a.ages}</p>
                  <p className="text-[14.5px] leading-[1.6] text-[#3a3833] m-0">{a.text}</p>
                </div>
              ))}
            </div>
            <p className="mt-5 text-[15px] text-gray-600 m-0">
              No big trip planned? It works just as well for a weekend away, a new town, a campground or a museum.{' '}
              <a href={CR_PDF_PATH} className="text-[#3d5c3b] font-medium underline">
                Get the free scorecard
              </a>
              , two sides with prompts, in color or{' '}
              <a href={CR_PDF_BW_PATH} className="text-[#3d5c3b] font-medium underline">
                black and white
              </a>
              , free, no sign-up.
            </p>
          </section>

          <section aria-labelledby="builds" className="rounded-2xl bg-white border border-[#e8e5de] p-6 md:p-7">
            <h2 id="builds" className="text-[20px] font-semibold text-[#2f2d29] mb-3">
              What a scorecard quietly teaches
            </h2>
            <ul className="space-y-2 m-0 pl-5 list-disc">
              {WHAT_IT_BUILDS.map((w) => (
                <li key={w} className="text-[15.5px] leading-[1.6] text-[#3a3833]">
                  {w}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[15.5px] leading-[1.6] text-[#3a3833] m-0">
              More on learning on the road in our{' '}
              <Link href="/guides/worldschooling-guide" className="text-[#3d5c3b] font-medium underline">
                worldschooling guide
              </Link>{' '}
              and in{' '}
              <Link href="/blog/worldschooling-el-salvador" className="text-[#3d5c3b] font-medium underline">
                our month of worldschooling in El Salvador
              </Link>
              .
            </p>
          </section>

          {/* Optional, never a gate: the scorecard stays one click, no email. */}
          <section aria-labelledby="course" className="rounded-2xl bg-[#FBF3DC] p-6 md:p-8 text-center">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] mb-2" style={{ color: ACCENT }}>
              Want more projects like this?
            </p>
            <h2 id="course" className="font-display text-[clamp(1.5rem,3vw,2rem)] tracking-tight text-[#2f2d29] mb-2">
              Real-World Learning in 5 Days
            </h2>
            <p className="mx-auto max-w-[52ch] text-[15.5px] leading-[1.6] text-gray-700 mb-5">
              A free email course from a former teacher of fifteen years: five short emails that show you the learning
              already hiding in your ordinary week, at home or on the road.
            </p>
            <div className="mx-auto max-w-[480px] text-left">
              <CourseSignup id="country-review" />
            </div>
          </section>

          <section aria-labelledby="faq">
            <h2 id="faq" className="font-display text-[clamp(1.6rem,3vw,2.1rem)] tracking-tight mb-4">
              Questions parents ask
            </h2>
            <div className="space-y-3">
              {FAQ.map((f) => (
                <details key={f.q} className="rounded-2xl bg-white border border-[#e8e5de] p-5">
                  <summary className="cursor-pointer text-[16px] font-semibold text-[#2f2d29]">{f.q}</summary>
                  <p className="mt-3 text-[15px] leading-[1.6] text-gray-600 m-0">{f.a}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="text-center text-[14.5px] leading-[1.6] text-gray-600">
            <p className="m-0">
              Using the scorecard with your family, a co-op or on your blog? You are welcome to share it or link to this page:
              <br />
              <span className="font-medium text-[#3d5c3b] [overflow-wrap:anywhere]">{CR_URL}</span>
            </p>
          </section>
        </div>
      </main>
    </>
  );
}
