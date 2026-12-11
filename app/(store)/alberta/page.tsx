import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import ScrollReveal from '@/components/shared/ScrollReveal';
import Eyebrow from '@/components/shared/PageEyebrow';
import { Tape, PAPER_SHADOW } from '@/components/shared/Paper';
import HomeFaqAccordion from '@/components/home/v2/HomeFaqAccordion';
import { ALBERTA_PROGRAM_CODES } from '@/lib/alberta';
import { PROGRAM_OFFER } from '@/lib/program-offer';
import { TRIAL_DAYS } from '@/lib/membership';

export const metadata: Metadata = {
  title: 'Using Your Alberta Home Education Funding',
  description:
    'How Alberta home education families can claim an Anywhere Learning membership with their funding: check with your program, join, and submit the itemized receipt.',
  alternates: { canonical: '/alberta' },
  openGraph: {
    title: 'Using Your Alberta Home Education Funding | Anywhere Learning',
    description: 'Real-world learning guides for kids 6 to 14, with a receipt ready for your home education program.',
    url: '/alberta',
  },
};

const TRIAL_HREF = '/start-trial?plan=annual';

const STEPS = [
  {
    title: 'Check with your program',
    body: 'Ask your facilitator or look at your program’s list of eligible resources. Many Alberta programs reimburse online learning memberships. Rules differ from program to program, so a quick check first saves a surprise.',
    rot: -1.2,
  },
  {
    title: 'Join the yearly membership',
    body: `Start with ${TRIAL_DAYS} days free, $0 today. If your program gave you a family code, enter it on the payment page.`,
    rot: 0.8,
  },
  {
    title: 'Download your receipt',
    body: 'After your first payment, open Account settings and choose “Receipt for funding.” Save it as a PDF and submit it to your program.',
    rot: -0.6,
  },
];

// Real afternoons, each one a guide in the library.
const MOMENTS: { src: string; guide: string; skill: string; alt: string; rot: number }[] = [
  { src: '/images/fall/party-planner-math.jpg', guide: 'Party Planner Math', skill: 'budgets + fractions', alt: 'Two kids icing cupcakes for a party they planned', rot: -3 },
  { src: '/images/fall/road-trip-calculator-pump.jpg', guide: 'Road Trip Calculator', skill: 'gas money + route planning', alt: 'A girl filling the car with gas after working out what it would cost', rot: 2 },
  { src: '/images/fall/grow-it-eat-it.jpg', guide: 'Grow It, Eat It', skill: 'biology', alt: 'A girl planting tomatoes in pots on the deck', rot: -1.5 },
  { src: '/images/fall/garden-plot-planner.jpg', guide: 'Garden Plot Planner', skill: 'measuring + area', alt: 'A girl and her dad building a garden box with a drill', rot: 2.5 },
  { src: '/images/fall/kitchen-math-v2.jpg', guide: 'Kitchen Math & Meal Planning', skill: 'servings + package prices', alt: 'A girl in a store aisle reading her own shopping list', rot: -2 },
  { src: '/images/fall/community-service-business.jpg', guide: 'Marketing Campaign Creator', skill: 'persuasive writing + counting', alt: 'A boy at a table with the banner he made for his babysitting app', rot: 1.5 },
];

const VISIT_POINTS = [
  'Every guide names the skills it builds, in plain words you can put in your plan.',
  'The Learning Record keeps track of what each child has done, guide by guide.',
  'Three levels per guide, so a 7-year-old and a 12-year-old work on the same project.',
  'It sits alongside any approach, from a structured plan to unschooling.',
];

const FAQS = [
  {
    q: 'Is Anywhere Learning a curriculum?',
    a: 'No. It is a library of 120+ step-by-step guides for real projects you do with your kids: planning a party on a budget, running a market stall, cooking for the family, building and testing. Each one has math, writing, reading or science built into a real task.',
  },
  {
    q: 'How does it fit my home education plan?',
    a: 'Each guide names the skills it builds, and the Learning Record in your account keeps track of what your kids have done. That gives you something concrete to show your facilitator at your visits.',
  },
  {
    q: 'What does the receipt say?',
    a: 'Anywhere Learning, 12-month membership: an online education resource with digital access to a library of hands-on learning guides for children ages 6 to 14, the access dates, the amount paid and a receipt number. If your program needs different wording, write to us.',
  },
  {
    q: 'Can I use the monthly plan instead?',
    a: 'Yes, and every monthly payment has its own receipt. Some programs prefer one yearly receipt, so the yearly plan is usually simpler to claim.',
  },
  {
    q: 'What ages is it for?',
    a: 'Kids 6 to 14. Every guide has three levels, so siblings can do the same project together, each at their own level.',
  },
  {
    q: 'What if my program doesn’t reimburse it?',
    a: `You still get the ${TRIAL_DAYS}-day free trial with nothing charged, and a 14-day money-back guarantee once you are charged.`,
  },
];

function ArrowIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <span aria-hidden="true" className="mt-0.5 inline-flex h-5 w-5 flex-none items-center justify-center rounded-full bg-forest">
      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5">
        <path d="M5 10.5l3 3 7-7" stroke="white" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </svg>
    </span>
  );
}

function TrialButton({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <Link
      href={TRIAL_HREF}
      className={`inline-flex items-center justify-center gap-2.5 rounded-2xl bg-forest px-9 py-[18px] text-lg font-semibold text-cream no-underline shadow-[0_12px_28px_-8px_rgba(88,129,87,0.45)] transition-all duration-200 hover:scale-[1.02] hover:bg-forest-dark active:scale-[0.97] ${className}`}
    >
      {children}
      <ArrowIcon />
    </Link>
  );
}

/** The receipt as a taped sheet of paper: what the family actually submits. */
function ReceiptSheet() {
  return (
    <div className={`relative rotate-[1.5deg] bg-white px-4 pb-4 pt-6 sm:px-7 sm:pb-6 sm:pt-8 ${PAPER_SHADOW}`}>
      <Tape className="left-1/2 -translate-x-1/2 -rotate-2" />
      <div className="flex items-start justify-between gap-3 border-b border-gray-200 pb-3 sm:pb-4">
        <div>
          <p className="m-0 text-[14px] font-semibold text-ink sm:text-[17px]">Anywhere Learning</p>
          <p className="m-0 mt-0.5 text-[12px] text-gray-500">anywherelearning.co</p>
        </div>
        <div className="text-right">
          <p className="m-0 text-[11px] font-semibold uppercase tracking-[0.16em] text-forest-dark">Receipt</p>
          <p className="m-0 mt-0.5 whitespace-nowrap text-[12px] text-gray-500">Paid in full</p>
        </div>
      </div>
      <div className="flex items-start justify-between gap-4 py-3 sm:py-4">
        <div>
          <p className="m-0 text-[14px] font-semibold text-ink">12-month membership</p>
          <p className="m-0 mt-1 hidden max-w-[240px] text-[12.5px] leading-[1.5] text-gray-600 sm:block">
            Online education resource: 120+ hands-on learning guides for ages 6 to 14
          </p>
          <p className="m-0 mt-1.5 text-[12px] text-gray-500">Access period: 12 months</p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-gray-200 pt-3 text-[13px] font-semibold text-ink sm:text-[14px]">
        <span className="hidden sm:inline">Funding claim</span>
        <span className="whitespace-nowrap rounded-full bg-[#eef3ea] px-2.5 py-0.5 text-[12px] font-semibold text-forest-dark">Ready to submit</span>
      </div>
    </div>
  );
}

/**
 * /alberta: for Alberta families with supervised home education funding.
 * Three steps (check, join, receipt), what the money buys, why facilitators
 * like it, the program codes partners have agreed to share, and a path for
 * facilitators. Careful wording on purpose: each supervising program decides
 * what it reimburses, so the page never promises a reimbursement.
 */
export default function AlbertaPage() {
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <div className="overflow-x-clip bg-cream text-ink">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />

      {/* ════════ HERO ════════ */}
      <section className="px-6 pb-16 pt-10 md:px-16 md:pb-20 md:pt-16">
        <div className="mx-auto grid max-w-[1200px] items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="text-center lg:text-left">
            <Eyebrow center className="lg:!inline-flex">For Alberta home education families</Eyebrow>
            <h1 className="mb-5 mt-4 font-display text-[clamp(2.4rem,5.2vw,4.4rem)] leading-[1.03] tracking-tight text-balance">
              Use your home ed funding for <span className="italic text-forest">real-world learning.</span>
            </h1>
            <p className="mx-auto mb-8 max-w-[540px] text-[17px] leading-[1.62] text-gray-600 text-pretty md:text-xl lg:mx-0">
              Many Alberta programs reimburse online learning memberships. Check with yours, join, and download an
              itemized receipt that is ready to submit.
            </p>
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start">
              <TrialButton>Try it free for {TRIAL_DAYS} days</TrialButton>
              <a href="#how" className="text-[15.5px] font-semibold text-forest-dark underline underline-offset-4">
                How it works
              </a>
            </div>
            <p className="mt-4 text-[13.5px] text-gray-500">$0 today &middot; cancel anytime &middot; receipt in your account</p>
          </div>

          {/* A real afternoon, and the receipt that pays for it. */}
          <div className="relative mx-auto w-full max-w-[500px] pb-28 sm:pb-16 lg:pb-10">
            <figure className={`relative m-0 w-[80%] -rotate-[3deg] bg-white p-2 pb-8 ${PAPER_SHADOW}`}>
              <Tape className="left-8 -rotate-6" />
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image
                  src="/images/fall/market-stall.jpg"
                  alt="A girl at her popcorn stand with a $2 sign she made"
                  fill
                  priority
                  sizes="(max-width: 1024px) 70vw, 390px"
                  className="object-cover"
                />
              </div>
            </figure>
            <div className="absolute bottom-0 right-0 w-[64%] sm:-bottom-8 sm:w-[62%] lg:-bottom-14 lg:-right-12">
              <ReceiptSheet />
            </div>
          </div>
        </div>

        <ScrollReveal delay={100}>
          <div className="mx-auto mt-16 grid max-w-[900px] grid-cols-3 border-t border-forest-dark/[0.16] pt-9">
            {[
              { n: '120+', l: 'Guides' },
              { n: '6–14', l: 'Ages' },
              { n: '3', l: 'Levels per guide' },
            ].map((s, i) => (
              <div key={s.l} className={`text-center ${i < 2 ? 'border-r border-forest-dark/[0.16]' : ''}`}>
                <div className="font-display text-[clamp(2rem,4vw,3rem)] leading-none text-forest">{s.n}</div>
                <div className="mt-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-500 md:text-[13px]">{s.l}</div>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </section>

      {/* ════════ THREE STEPS ════════ */}
      <section id="how" className="scroll-mt-24 px-6 py-20 md:px-16 md:py-24" style={{ background: '#F2EFE4' }}>
        <div className="mx-auto max-w-[1140px]">
          <ScrollReveal>
            <div className="mb-12 text-center">
              <Eyebrow center>How it works</Eyebrow>
              <h2 className="mt-4 font-display text-[clamp(1.8rem,3.4vw,2.75rem)] leading-[1.06] tracking-tight text-balance">
                Three steps, <span className="italic text-forest">one receipt.</span>
              </h2>
            </div>
          </ScrollReveal>
          <ol className="m-0 grid list-none gap-8 p-0 md:grid-cols-3 md:gap-6">
            {STEPS.map((s, i) => (
              <ScrollReveal key={s.title} delay={i * 120}>
                <li
                  className={`relative h-full bg-[#FFFDF8] px-6 pb-7 pt-9 ${PAPER_SHADOW}`}
                  style={{ transform: `rotate(${s.rot}deg)` }}
                >
                  <Tape className="left-1/2 w-16 -translate-x-1/2 -rotate-2" />
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#C97B5C] font-display text-[22px] font-semibold text-white shadow-[0_6px_14px_-6px_rgba(201,123,92,0.8)]">
                    {i + 1}
                  </span>
                  <h3 className="mt-4 font-display text-[22px] leading-tight text-ink">{s.title}</h3>
                  <p className="mt-2.5 text-[15.5px] leading-[1.6] text-gray-600">{s.body}</p>
                </li>
              </ScrollReveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ════════ WHAT IT PAYS FOR ════════ */}
      <section className="px-6 py-20 md:px-16 md:py-24">
        <div className="mx-auto max-w-[1140px]">
          <ScrollReveal>
            <div className="mb-12 max-w-[720px]">
              <Eyebrow>What your funding pays for</Eyebrow>
              <h2 className="mt-4 font-display text-[clamp(1.8rem,3.4vw,2.75rem)] leading-[1.06] tracking-tight text-balance">
                Real school subjects, <span className="italic text-forest">inside a real job.</span>
              </h2>
              <p className="mt-3 text-lg leading-[1.65] text-gray-600">
                Each guide walks you through a real project you do together, step by step. The math, writing,
                reading and science happen along the way.
              </p>
            </div>
          </ScrollReveal>
          <ul className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-7 p-0 sm:gap-x-6 md:grid-cols-3 md:gap-y-9">
            {MOMENTS.map((m, i) => (
              <li
                key={m.src}
                className={`relative bg-white p-1.5 pb-2.5 sm:p-2 sm:pb-3 ${PAPER_SHADOW}`}
                style={{ transform: `rotate(${m.rot}deg)` }}
              >
                {i % 2 === 0 && <Tape className="left-1/2 w-14 -translate-x-1/2 -rotate-3 sm:w-16" />}
                <div className="relative aspect-square overflow-hidden">
                  <Image src={m.src} alt={m.alt} fill sizes="(max-width: 768px) 46vw, 340px" className="object-cover" />
                </div>
                <p className="mt-2 text-center font-display text-[14px] font-semibold leading-tight text-forest-dark sm:text-[17px]">
                  {m.guide}
                </p>
                <p className="mt-0.5 text-center text-[12.5px] italic text-gray-500 sm:text-[13.5px]">{m.skill}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ════════ FACILITATOR VISITS ════════ */}
      <section className="px-6 py-20 md:px-16 md:py-24" style={{ background: '#F2EFE4' }}>
        <div className="mx-auto grid max-w-[1100px] items-center gap-12 md:grid-cols-[1fr_1fr] md:gap-16">
          <ScrollReveal direction="left">
            <div className="relative mx-auto w-full max-w-[420px]">
              <div className={`relative rotate-[1.5deg] bg-white p-1.5 ${PAPER_SHADOW}`}>
                <Tape className="left-1/2 -translate-x-1/2 -rotate-2" />
                <div className="relative aspect-[900/1165] overflow-hidden">
                  <Image
                    src="/images/fall/invent-a-sport-step-2-v2.jpg"
                    alt="A page from the Invent a New Sport guide: what your kid does, what you do, questions to ask and three levels"
                    fill
                    sizes="(max-width: 768px) 90vw, 420px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </ScrollReveal>
          <ScrollReveal direction="right">
            <div>
              <Eyebrow>For your facilitator visits</Eyebrow>
              <h2 className="mb-6 mt-4 font-display text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.06] tracking-tight text-balance">
                Something real to show <span className="italic text-forest">at every visit.</span>
              </h2>
              <ul className="m-0 list-none space-y-4 p-0">
                {VISIT_POINTS.map((t) => (
                  <li key={t} className="flex gap-3 text-[16.5px] leading-[1.55] text-gray-700">
                    <CheckIcon />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ════════ AMELIE ════════ */}
      <section className="px-6 py-20 md:px-16 md:py-24">
        <div className="mx-auto grid max-w-[1000px] grid-cols-1 items-center gap-10 md:grid-cols-[0.8fr_1fr] md:gap-14">
          <figure className={`relative m-0 mx-auto w-full max-w-[360px] -rotate-[1.5deg] bg-white p-3 pb-4 ${PAPER_SHADOW}`}>
            <Tape className="left-10 -rotate-6" />
            <Tape className="right-10 rotate-6" color="rgba(169,193,163,0.85)" />
            <div className="relative aspect-[4/5] overflow-hidden">
              <Image src="/images/fall/amelie-portrait.jpg" alt="Amelie and her kids on a mountain hike" fill sizes="(max-width: 768px) 90vw, 360px" quality={90} className="object-cover" />
            </div>
            <figcaption className="mt-3 text-center font-display text-[20px] italic text-[#C97B5C]">xo, Amelie</figcaption>
          </figure>
          <ScrollReveal direction="right">
            <div>
              <Eyebrow>Made by a teacher, for parents</Eyebrow>
              <h2 className="mb-5 mt-4 font-display text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.06] tracking-tight">
                Hi, I&apos;m Amelie.
              </h2>
              <p className="mb-4 text-lg leading-[1.72] text-gray-600">
                I started my teaching career in Cochrane, Alberta, and taught for 15 years before taking a year to
                travel and homeschool my two kids. We kept going.
              </p>
              <p className="mb-0 text-lg leading-[1.72] text-gray-600">
                I watched kids get hours of instruction and almost no practice. So I built the thing I wished I&apos;d
                had: real-world projects, written for you step by step, so the learning happens while you do it together.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ════════ CODES + FACILITATORS ════════ */}
      <section className="px-6 py-20 md:px-16 md:py-24" style={{ background: '#F2EFE4' }}>
        <div className="mx-auto grid max-w-[1040px] gap-10 md:grid-cols-2 md:gap-8">
          <ScrollReveal>
            <div className={`relative h-full rounded-2xl border border-[#e7d3b0] bg-[#FBF3DC] px-7 pb-7 pt-9 ${PAPER_SHADOW}`}>
              <Tape className="left-8 -rotate-3" />
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-gold-dark">Program codes</p>
              <h3 className="mt-2 font-display text-[26px] leading-tight text-ink">
                {PROGRAM_OFFER.percentOff}% off your first year
              </h3>
              <p className="mt-2 text-[15.5px] leading-[1.6] text-gray-700">
                Families in a partner program get {PROGRAM_OFFER.percentOff}% off the yearly plan. Enter your
                program&apos;s code on the payment page.
              </p>
              {ALBERTA_PROGRAM_CODES.length > 0 ? (
                <ul className="m-0 mt-5 list-none space-y-2 p-0">
                  {ALBERTA_PROGRAM_CODES.map((p) => (
                    <li key={p.code} className="flex items-center justify-between gap-4 rounded-xl border-[1.5px] border-dashed border-gold bg-white px-4 py-3">
                      <span className="text-[15px] text-gray-800">{p.program}</span>
                      <span className="font-mono text-[15px] font-semibold tracking-wider text-forest-dark">{p.code}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-5 rounded-xl border-[1.5px] border-dashed border-gold bg-white/70 px-4 py-3 text-[14.5px] leading-[1.55] text-gray-600">
                  Partner programs are being added. If your program shared a code with you, enter it at checkout.
                </p>
              )}
            </div>
          </ScrollReveal>
          <ScrollReveal delay={120}>
            <div className="relative flex h-full flex-col rounded-2xl bg-forest-dark px-7 pb-7 pt-9 text-cream shadow-[0_18px_30px_-20px_rgba(45,58,46,0.8)]">
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-gold-light">Facilitators and coordinators</p>
              <h3 className="mt-2 font-display text-[26px] leading-tight">See the library before you recommend it.</h3>
              <p className="mt-2 flex-1 text-[15.5px] leading-[1.6] text-cream/80">
                Home education staff get a free 12-month account to look through every guide. Ask about a family code
                for your program, too.
              </p>
              <Link
                href="/facilitators"
                className="mt-6 inline-flex items-center justify-center gap-2.5 self-start rounded-2xl bg-cream px-6 py-3.5 text-[16px] font-semibold text-forest-dark no-underline transition-all hover:scale-[1.02] hover:bg-white"
              >
                Request a free account
                <ArrowIcon />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ════════ FAQ ════════ */}
      <section className="px-6 py-20 md:px-16 md:py-24">
        <div className="mx-auto max-w-[1100px]">
          <ScrollReveal>
            <div className="mb-8">
              <Eyebrow>Questions</Eyebrow>
              <h2 className="mt-4 font-display text-[clamp(1.8rem,3.4vw,2.6rem)] leading-[1.06] tracking-tight">
                Before you start
              </h2>
            </div>
          </ScrollReveal>
          <HomeFaqAccordion faqs={FAQS} />
        </div>
      </section>

      {/* ════════ FINAL CTA ════════ */}
      <section className="relative px-6 py-24 md:px-16 md:py-[110px]">
        <div className="absolute inset-0 bg-cover bg-[center_45%]" style={{ backgroundImage: "url('/hero.jpg')" }} aria-hidden="true" />
        <div className="absolute inset-0 bg-forest-dark/[0.84]" aria-hidden="true" />
        <div className="relative mx-auto max-w-[760px] text-center">
          <ScrollReveal>
            <h2 className="mb-5 font-display text-[clamp(1.9rem,3.8vw,3rem)] leading-[1.06] text-cream">
              Put this year&apos;s funding into <span className="italic text-gold-light">real projects.</span>
            </h2>
            <p className="mx-auto mb-8 max-w-[560px] text-lg leading-[1.7] text-cream/[0.82]">
              A party your kid plans, a stall they run, a garden they measure. With you right there, and a receipt
              waiting in your account.
            </p>
            <Link
              href={TRIAL_HREF}
              className="inline-flex items-center gap-2.5 rounded-2xl bg-cream px-11 py-[18px] text-lg font-semibold text-forest-dark no-underline shadow-[0_12px_28px_-8px_rgba(0,0,0,0.35)] transition-all duration-200 hover:scale-[1.03] hover:bg-white active:scale-[0.97]"
            >
              Try it free for {TRIAL_DAYS} days
              <ArrowIcon />
            </Link>
            <p className="mt-[22px] text-[14.5px] text-cream/[0.62]">$0 today &middot; cancel anytime &middot; 14-day money-back guarantee</p>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
