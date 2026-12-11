import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import ScrollReveal from '@/components/shared/ScrollReveal';
import Eyebrow from '@/components/shared/PageEyebrow';
import { Tape, PAPER_SHADOW } from '@/components/shared/Paper';
import { coverSrc } from '@/lib/cover';
import FacilitatorForm from './FacilitatorForm';

export const metadata: Metadata = {
  title: 'Free Accounts for Home Education Facilitators',
  description:
    'Home education facilitators and coordinators can get a free Anywhere Learning account to look through 120+ real-world learning guides before recommending them to families.',
  alternates: { canonical: '/facilitators' },
  openGraph: {
    title: 'Free Accounts for Home Education Facilitators | Anywhere Learning',
    description: 'Look through the whole library before you recommend it to families.',
    url: '/facilitators',
  },
};

const COVERS: { src: string; alt: string; cls: string }[] = [
  { src: '/products/party-planner-math.jpg', alt: 'Party Planner Math guide cover', cls: 'left-0 top-12 w-[50%] -rotate-[7deg]' },
  { src: '/products/budget-challenge.jpg', alt: 'Budget Challenge guide cover', cls: 'right-0 top-14 w-[50%] rotate-[6deg]' },
  { src: '/products/market-stall-pitch.jpg', alt: 'Market Stall Pitch guide cover', cls: 'left-1/2 top-0 z-10 w-[56%] -translate-x-1/2 rotate-[1deg]' },
];

const POINTS = [
  {
    kicker: 'Real tasks, real skills',
    title: 'School subjects inside a real job',
    body: 'Budgeting a party, pricing a market stall, cooking for the family, building and testing. Math, writing, reading and science are built into the task.',
    rot: -1.2,
  },
  {
    kicker: 'For your visits',
    title: 'Something to show you',
    body: 'Every guide names the skills it builds, and the Learning Record keeps track of what each child has done. Families arrive with concrete evidence of learning.',
    rot: 0.8,
  },
  {
    kicker: 'Any approach',
    title: 'Parent-led, low prep',
    body: 'Three levels per guide for ages 6 to 14. It works alongside structured plans and unschooling alike, and families can claim it with an itemized receipt.',
    rot: -0.6,
  },
];

function ArrowIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/**
 * /facilitators: free accounts for home education facilitators and
 * coordinators (Alberta first). The request goes to the owner, who grants
 * 12 months at /admin/grants. Linked from /alberta and the program emails.
 */
export default function FacilitatorsPage() {
  return (
    <div className="overflow-x-clip bg-cream text-ink">
      {/* ════════ HERO ════════ */}
      <section className="px-6 pb-16 pt-10 md:px-16 md:pb-24 md:pt-16">
        <div className="mx-auto grid max-w-[1200px] items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="text-center lg:text-left">
            <Eyebrow center className="lg:!inline-flex">For facilitators and coordinators</Eyebrow>
            <h1 className="mb-5 mt-4 font-display text-[clamp(2.4rem,5.2vw,4.3rem)] leading-[1.03] tracking-tight text-balance">
              See the library before you <span className="italic text-forest">recommend it.</span>
            </h1>
            <p className="mx-auto mb-8 max-w-[540px] text-[17px] leading-[1.62] text-gray-600 text-pretty md:text-xl lg:mx-0">
              120+ hands-on learning guides that families do together, for kids 6 to 14. Home education staff get a
              free 12-month account to look through every one.
            </p>
            <a
              href="#request"
              className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-forest px-9 py-[18px] text-lg font-semibold text-cream no-underline shadow-[0_12px_28px_-8px_rgba(88,129,87,0.45)] transition-all duration-200 hover:scale-[1.02] hover:bg-forest-dark active:scale-[0.97]"
            >
              Request a free account
              <ArrowIcon />
            </a>
            <p className="mt-4 text-[13.5px] text-gray-500">Free for 12 months &middot; no card &middot; set up by Amelie herself</p>
          </div>

          {/* Three guide covers, fanned like paper on a desk. */}
          <div className="relative mx-auto aspect-[10/9] w-full max-w-[540px]">
            {COVERS.map((c, i) => (
              <div key={c.src} className={`absolute bg-white p-1.5 ${PAPER_SHADOW} ${c.cls}`}>
                {i === 2 && <Tape className="left-1/2 -translate-x-1/2 -rotate-2" />}
                <div className="relative aspect-[8.5/11] overflow-hidden">
                  <Image src={coverSrc(c.src)!} alt={c.alt} fill priority sizes="(max-width: 1024px) 45vw, 260px" className="object-cover object-top" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════ WHY ════════ */}
      <section className="px-6 py-20 md:px-16 md:py-24" style={{ background: '#F2EFE4' }}>
        <div className="mx-auto max-w-[1140px]">
          <ScrollReveal>
            <div className="mb-12 text-center">
              <Eyebrow center>Why families like it</Eyebrow>
              <h2 className="mt-4 font-display text-[clamp(1.8rem,3.4vw,2.75rem)] leading-[1.06] tracking-tight text-balance">
                Real learning you can <span className="italic text-forest">actually see.</span>
              </h2>
            </div>
          </ScrollReveal>
          <ul className="m-0 grid list-none gap-8 p-0 md:grid-cols-3 md:gap-6">
            {POINTS.map((p, i) => (
              <ScrollReveal key={p.title} delay={i * 120}>
                <li className={`relative h-full bg-[#FFFDF8] px-6 pb-7 pt-9 ${PAPER_SHADOW}`} style={{ transform: `rotate(${p.rot}deg)` }}>
                  <Tape className="left-1/2 w-16 -translate-x-1/2 -rotate-2" />
                  <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-gold-dark">{p.kicker}</p>
                  <h3 className="mt-2 font-display text-[22px] leading-tight text-ink">{p.title}</h3>
                  <p className="mt-2.5 text-[15.5px] leading-[1.6] text-gray-600">{p.body}</p>
                </li>
              </ScrollReveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ════════ AMELIE ════════ */}
      <section className="px-6 py-20 md:px-16 md:py-24">
        <div className="mx-auto grid max-w-[1000px] grid-cols-1 items-center gap-10 md:grid-cols-[0.8fr_1fr] md:gap-14">
          <figure className={`relative m-0 mx-auto w-full max-w-[340px] -rotate-[1.5deg] bg-white p-3 pb-4 ${PAPER_SHADOW}`}>
            <Tape className="left-10 -rotate-6" />
            <Tape className="right-10 rotate-6" color="rgba(169,193,163,0.85)" />
            <div className="relative aspect-[4/5] overflow-hidden">
              <Image src="/images/fall/amelie-portrait.jpg" alt="Amelie and her kids on a mountain hike" fill sizes="(max-width: 768px) 90vw, 340px" quality={90} className="object-cover" />
            </div>
            <figcaption className="mt-3 text-center font-display text-[20px] italic text-[#C97B5C]">xo, Amelie</figcaption>
          </figure>
          <ScrollReveal direction="right">
            <div>
              <Eyebrow>Teacher to teacher</Eyebrow>
              <h2 className="mb-5 mt-4 font-display text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.06] tracking-tight">
                Hi, I&apos;m Amelie.
              </h2>
              <p className="mb-4 text-lg leading-[1.72] text-gray-600">
                I started my teaching career in Cochrane, Alberta, and taught for 15 years before taking a year to
                travel and homeschool my two kids. We kept going.
              </p>
              <p className="mb-0 text-lg leading-[1.72] text-gray-600">
                I made these guides for parents who want their kids to practise real skills, not just hear about them.
                If you think they could help some of your families, I would love for you to take a look.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ════════ REQUEST ════════ */}
      <section id="request" className="scroll-mt-24 px-6 py-20 md:px-16 md:py-24" style={{ background: '#F2EFE4' }}>
        <div className="mx-auto max-w-[720px]">
          <ScrollReveal>
            <div className="mb-8 text-center">
              <Eyebrow center>Free 12-month account</Eyebrow>
              <h2 className="mt-4 font-display text-[clamp(1.8rem,3.4vw,2.6rem)] leading-[1.06] tracking-tight">
                Request your <span className="italic text-forest">free account.</span>
              </h2>
              <p className="mx-auto mt-3 max-w-[540px] text-[16.5px] leading-[1.6] text-gray-600">
                Interested in a family code or a program-wide license? Say so in the note and Amelie will follow up.
              </p>
            </div>
          </ScrollReveal>
          <FacilitatorForm />
          <p className="mt-8 text-center text-[15px] text-gray-600">
            Sending families here? The{' '}
            <Link href="/alberta" className="font-semibold text-forest-dark underline underline-offset-4">
              Alberta
            </Link>{' '}
            and{' '}
            <Link href="/saskatchewan" className="font-semibold text-forest-dark underline underline-offset-4">
              Saskatchewan
            </Link>{' '}
            funding pages explain how to claim the membership and get a receipt.
          </p>
        </div>
      </section>
    </div>
  );
}
