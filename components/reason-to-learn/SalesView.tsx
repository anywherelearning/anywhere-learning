import Image from "next/image";
import { coverSrc } from "@/lib/cover";
import PageEyebrow from "@/components/shared/PageEyebrow";
import LiveSignup from "@/components/live/LiveSignup";
import {
  REASON_TO_LEARN,
  RTL_CALLS_LABEL,
  RTL_CALL_DATES,
  RTL_WRAPUP_DATE,
  RTL_WRAPUP_LABEL,
  RTL_CLOSES_LABEL,
  RTL_PRICE,
  RTL_REFUND_LABEL,
  RTL_WEEKS,
} from "@/lib/reason-to-learn";
import { POST_FOUNDER_PRICE_USD } from "@/lib/membership";

/**
 * Jan 13 to 26: the A Reason to Learn sales page. The six weeks are the
 * page's spine, drawn as a trail (like the member map). Checkout buttons are
 * plain forms posting to /api/checkout/reason-to-learn.
 */

const ACTION = "/api/checkout/reason-to-learn";

const A_WEEK: { when: string; what: string }[] = [
  { when: `Tuesday, 8 PM ET`, what: "A 40-minute call on Zoom: how last week went, your questions, and a walk-through of this week's project so you start it ready. Recorded and posted the same evening." },
  { when: "Right after the call", what: "The guide lands in your inbox and in the group, with a 3-minute video from me on what to look for." },
  { when: "Any day that suits you", what: "Your family does the guide together. Post a photo, a question, or a win in the private group. I reply to every family myself." },
  { when: "By Monday", what: "Show-and-tell: one photo of what your kid made this week. Seeing other families' projects is half the fun." },
];

const HERO_PHOTOS = [
  {
    src: "/images/reason-to-learn/hero-kitchen.jpg",
    alt: "A girl in a store aisle reading her own shopping list, with a basket of food at her feet",
    caption: "Shopping from her own list",
    aspect: "aspect-[4/5]",
    className: "w-[31%] max-w-[230px] -rotate-[5deg] translate-y-3 md:-mr-6",
  },
  {
    src: "/images/reason-to-learn/hero-movie.jpg",
    alt: "A dad, a girl and a boy acting out a scene on a sofa for their homemade movie",
    caption: "Filming their movie",
    aspect: "aspect-[11/9]",
    className: "w-[40%] max-w-[330px] rotate-[1.5deg]",
  },
  {
    src: "/images/reason-to-learn/hero-tour.jpg",
    alt: "A girl talking to the camera by a lake, leading a tour",
    caption: "Leading the tour",
    aspect: "aspect-[4/5]",
    className: "w-[31%] max-w-[230px] rotate-[4deg] translate-y-2 md:-ml-6",
  },
];

const CHANGES: { title: string; body: string }[] = [
  {
    title: "Six things your kids made",
    body: "A scavenger hunt, a family meal, a movie, a walking tour, a business pitch, and a project they chose and led. Real work, with real people on the other end.",
  },
  {
    title: "Math and writing that had a reason",
    body: "Clues, prices, servings, a script, a route, a pitch. None of it on a worksheet, all of it needed to get the job done.",
  },
  {
    title: "A way of doing this you keep",
    body: "By week 6 you know how to pick a project, hand over the right parts, and ask instead of tell. Then you have a full year of the library to keep going.",
  },
];

const FAQS: { q: string; a: string }[] = [
  {
    q: "What ages is it for?",
    a: "Kids 6 to 14. Every guide has three levels, so siblings of different ages work on the same project at the same table. One price covers your whole family.",
  },
  {
    q: "How much time does it take?",
    a: "Plan on two to four hours a week, spread however you like. Some weeks are one long afternoon, some are a little each day. The live call is optional and recorded.",
  },
  {
    q: "We're not homeschoolers. Does it still work?",
    a: "Yes. Plenty of families do the projects on weekends and evenings. Nothing here asks you to replace school, just to give your kids real things to do with what they learn.",
  },
  {
    q: "What if we miss a week, or we're travelling?",
    a: "Catch up whenever you can. The guides work anywhere, the calls are recorded, and the group stays open the whole six weeks. Nobody falls behind, because there's nothing to fall behind on.",
  },
  {
    q: "Which time zone are the calls in?",
    a: "Tuesdays at 8 PM Eastern, which is 5 PM Pacific and Wednesday lunchtime in Australia. If that doesn't work where you live, watch the replay and post your questions in the group. I answer those too.",
  },
  {
    q: "Do we need to buy materials?",
    a: "No kits, nothing to order. Each guide uses what's already in a normal house: paper and pens, the kitchen, a phone or tablet for filming (or none, if it's a live show), and a few dollars your kid can borrow from the family sharks.",
  },
  {
    q: "I'm already a member. What's different?",
    a: `You already have the library, so you pay $${RTL_PRICE.member} for the six weeks: the group, the calls, the weekly videos and my replies. Sign in with your membership email and the member price comes up on its own.`,
  },
  {
    q: "What if it's not for us?",
    a: `You get a full refund until ${RTL_REFUND_LABEL}, the end of week 1. Just email me.`,
  },
  {
    q: "Can we use our education funding?",
    a: "Some home education programs accept it as a learning resource. Your receipt lists exactly what you bought, so you can send it to your program and ask. Check with them before you count on it.",
  },
];

export default function SalesView({
  seatsLeft,
  isMember,
  error,
  preview,
  email,
}: {
  email: string;
  seatsLeft: number;
  isMember: boolean;
  error?: string;
  preview: boolean;
}) {
  const full = seatsLeft <= 0;
  const cap = REASON_TO_LEARN.capFamilies;
  const seatsLine = full
    ? `All ${cap} spots are taken`
    : seatsLeft >= cap
      ? `${cap} families max`
      : seatsLeft === 1
        ? "1 spot left"
        : `${seatsLeft} of ${cap} spots left`;

  return (
    <main className="bg-[#F2EFE4]">
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0"
          style={{ background: "radial-gradient(120% 90% at 50% 0%, #ffffff 0%, #F2EFE4 55%, #EAE7D8 100%)" }}
        />
        <div className="relative mx-auto max-w-[880px] px-6 pb-14 pt-12 text-center md:pt-16">
          <PageEyebrow center className="al-fade">
            Small group · February 2 to March 16 · Ages 6 to 14
          </PageEyebrow>
          <h1 className="al-rise mt-4 font-display text-[clamp(2.6rem,6.5vw,4.5rem)] leading-[1.02] tracking-tight text-balance">
            A Reason to <span className="italic text-forest">Learn</span>
          </h1>
          <p className="mt-3 text-[19px] font-medium text-gray-700">{REASON_TO_LEARN.subtitle}</p>
          <p className="mx-auto mt-6 max-w-[58ch] text-[18px] leading-[1.7] text-gray-700">
            You don&apos;t need a worksheet to do math. You need a reason to do math. For six weeks, your family
            does one real project a week, alongside a small group of families, with me there when you get stuck.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3">
            <a
              href="#join"
              className="inline-flex items-center gap-2 rounded-full bg-forest px-8 py-4 text-[17px] font-semibold text-white shadow-[0_14px_30px_-14px_rgba(61,92,59,0.8)] transition hover:bg-forest-dark"
            >
              {full ? "Join the waitlist" : "Get your spot"} <span aria-hidden="true">&rarr;</span>
            </a>
            <p className="text-[14.5px] text-gray-600">
              <span className="font-semibold text-ink">{seatsLine}</span> · Sign-ups close {RTL_CLOSES_LABEL}
            </p>
          </div>
        </div>

        {/* Three real moments from the six weeks, as polaroids (same language as the trail). */}
        <div className="relative mx-auto flex max-w-[960px] items-end justify-center gap-1.5 px-3 md:gap-0 md:px-4 pb-16 md:pb-20">
          {HERO_PHOTOS.map((ph, i) => (
            <figure
              key={ph.src}
              className={`relative bg-white p-2 pb-3 shadow-[0_24px_48px_-24px_rgba(45,58,46,0.55)] md:p-3 md:pb-4 ${ph.className} ${i === 1 ? "z-10" : ""}`}
            >
              <div className={`relative overflow-hidden bg-[#eee] ${ph.aspect}`}>
                <Image src={ph.src} alt={ph.alt} fill sizes="(min-width: 768px) 300px, 34vw" className="object-cover" priority={i === 1} />
              </div>
              <figcaption className="mt-2 text-center text-[10.5px] italic leading-tight text-gray-600 md:text-[13.5px]">
                {ph.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ── What changes ─────────────────────────────────────────────── */}
      <section className="bg-cream">
        <div className="mx-auto max-w-[1040px] px-6 py-16 md:py-20">
          <h2 className="text-center font-display text-[clamp(1.85rem,4.5vw,2.6rem)] leading-[1.08] tracking-tight">
            Six weeks from now, <span className="italic text-forest">you&apos;ll have</span>
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {CHANGES.map((c, i) => (
              <div key={c.title} className="rounded-2xl border border-[#E7E1CF] bg-white/70 p-6">
                <div className="font-display text-[28px] italic leading-none text-gold">{i + 1}</div>
                <h3 className="mt-3 text-[18px] font-semibold leading-snug text-ink">{c.title}</h3>
                <p className="mt-2 text-[15.5px] leading-[1.65] text-gray-700">{c.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── The trail ────────────────────────────────────────────────── */}
      <section className="relative">
        <div className="mx-auto max-w-[920px] px-6 py-16 md:py-24">
          <PageEyebrow center>The six weeks</PageEyebrow>
          <h2 className="mt-3 text-center font-display text-[clamp(1.85rem,4.5vw,2.6rem)] leading-[1.08] tracking-tight">
            One real project <span className="italic text-forest">a week</span>
          </h2>
          <p className="mx-auto mt-4 max-w-[52ch] text-center text-[16.5px] leading-[1.65] text-gray-700">
            My own kids did every one of these. The photos on the covers are theirs.
          </p>

          <ol className="relative mt-14">
            {/* the trail line */}
            <div
              aria-hidden="true"
              className="absolute bottom-6 left-[27px] top-6 w-0 border-l-[3px] border-dashed border-[#C9BFA3] md:left-1/2 md:-ml-[1.5px]"
            />
            {RTL_WEEKS.map((w, i) => {
              const right = i % 2 === 1;
              return (
                <li key={w.week} className="relative pb-14 last:pb-0">
                  {/* stop marker */}
                  <div className="absolute left-0 top-2 z-10 flex h-[57px] w-[57px] flex-col items-center justify-center rounded-full border-[3px] border-[#F2EFE4] bg-forest-dark text-white shadow-md md:left-1/2 md:-ml-[28.5px]">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.12em] opacity-80">Week</span>
                    <span className="-mt-0.5 text-[20px] font-bold leading-none">{w.week}</span>
                  </div>
                  <div className={`grid items-center gap-6 pl-[80px] md:grid-cols-2 md:gap-16 md:pl-0`}>
                    <div className={`${right ? "md:order-2 md:pl-12" : "md:pr-12 md:text-right"}`}>
                      <div className="text-[13px] font-semibold uppercase tracking-[0.12em] text-forest">{w.dates}</div>
                      <h3 className="mt-1 font-display text-[clamp(1.5rem,3.2vw,1.95rem)] leading-[1.1] tracking-tight text-ink">
                        {w.title}
                      </h3>
                      <p className="mt-2 text-[15.5px] leading-[1.65] text-gray-700">{w.blurb}</p>
                      <p className="mt-3 text-[13.5px] font-medium text-gray-500">Builds: {w.builds}</p>
                    </div>
                    <div className={`${right ? "md:order-1 md:pr-12" : "md:pl-12"}`}>
                      {w.slug ? (
                        <div
                          className={`relative mx-auto aspect-[4/5] w-full max-w-[230px] overflow-hidden rounded-[6px] bg-white shadow-[0_22px_40px_-22px_rgba(45,58,46,0.6)] ${
                            right ? "rotate-[2.5deg] md:ml-auto md:mr-0" : "rotate-[-2.5deg] md:ml-0 md:mr-auto"
                          }`}
                        >
                          <Image src={coverSrc(`/products/${w.slug}.jpg`)!} alt={`${w.title} guide cover`} fill sizes="230px" className="object-cover" />
                        </div>
                      ) : (
                        <div className="mx-auto flex aspect-[4/5] w-full max-w-[230px] flex-col items-center justify-center rounded-[6px] border-[3px] border-dashed border-[#C9BFA3] bg-white/60 p-6 text-center md:ml-0 md:mr-auto">
                          <span className="font-display text-[44px] italic leading-none text-gold">?</span>
                          <span className="mt-3 text-[15px] font-semibold text-ink">Their pick</span>
                          <span className="mt-1 text-[13.5px] leading-snug text-gray-600">from 120+ guides in the library</span>
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* ── A normal week ────────────────────────────────────────────── */}
      <section className="bg-cream">
        <div className="mx-auto grid max-w-[1040px] gap-12 px-6 py-16 md:grid-cols-[1.15fr_0.85fr] md:py-20">
          <div>
            <h2 className="font-display text-[clamp(1.85rem,4.5vw,2.6rem)] leading-[1.08] tracking-tight">
              A normal <span className="italic text-forest">week</span>
            </h2>
            <dl className="mt-7 divide-y divide-[#E7E1CF] border-y border-[#E7E1CF]">
              {A_WEEK.map((r) => (
                <div key={r.when} className="grid gap-1 py-4 sm:grid-cols-[150px_1fr] sm:gap-5">
                  <dt className="text-[13px] font-semibold uppercase tracking-[0.12em] text-forest">{r.when}</dt>
                  <dd className="text-[15.5px] leading-[1.6] text-gray-700">{r.what}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="self-center rounded-2xl bg-white p-6 shadow-[0_24px_48px_-36px_rgba(45,58,46,0.6)]">
            <div className="text-[13px] font-semibold uppercase tracking-[0.12em] text-forest">Live calls</div>
            <p className="mt-2 text-[17px] font-semibold text-ink">{RTL_CALLS_LABEL}, 40 minutes</p>
            <p className="mt-1 text-[15px] leading-[1.6] text-gray-700">
              That&apos;s 5 PM Pacific and Wednesday lunchtime in Australia. Every call is recorded, so any time zone works.
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {RTL_CALL_DATES.map((d) => (
                <li key={d} className="rounded-full bg-[#F2EFE4] px-3 py-1 text-[13.5px] font-medium text-gray-700">
                  {d}
                </li>
              ))}
              <li className="rounded-full border border-dashed border-gold px-3 py-1 text-[13.5px] font-medium text-gray-700">
                {RTL_WRAPUP_DATE} · wrap-up
              </li>
            </ul>
            <p className="mt-5 text-[14.5px] leading-[1.6] text-gray-600">
              The first call walks you through how the six weeks work and the week 1 project, and each guide lands in your
              inbox right after its call. After week 6, join an
              optional wrap-up on {RTL_WRAPUP_LABEL}: a show-and-tell where each family shares one moment from
              the six weeks.
            </p>
          </div>
        </div>
      </section>

      {/* ── A member's words (Victoria, consent on file: first name + UK, use anywhere) ── */}
      <section className="bg-cream">
        <figure className="mx-auto max-w-[720px] px-6 py-14 text-center md:py-16">
          <div aria-hidden="true" className="font-display text-[56px] italic leading-none text-gold">&ldquo;</div>
          <blockquote className="mt-1 text-[clamp(1.25rem,2.6vw,1.6rem)] leading-[1.45] text-ink">
            Everything we have done so far has kept them so engaged and they have had so much{" "}
            <span className="italic text-forest">fun.</span>
          </blockquote>
          <figcaption className="mt-4 text-[14.5px] text-gray-600">
            Victoria · UK · A member family using the guides
          </figcaption>
        </figure>
      </section>

      {/* ── Price ────────────────────────────────────────────────────── */}
      <section id="join" className="scroll-mt-20">
        <div className="mx-auto max-w-[1000px] px-6 py-16 md:py-24">
          <PageEyebrow center>{seatsLine}</PageEyebrow>
          <h2 className="mt-3 text-center font-display text-[clamp(1.85rem,4.5vw,2.6rem)] leading-[1.08] tracking-tight">
            Get your <span className="italic text-forest">spot</span>
          </h2>
          <p className="mx-auto mt-4 max-w-[54ch] text-center text-[16.5px] leading-[1.65] text-gray-700">
            {cap} families at most, so I can answer every one of you. Sign-ups close {RTL_CLOSES_LABEL}.
          </p>

          {error ? (
            <div role="alert" className="mx-auto mt-6 max-w-[640px] rounded-xl border border-[#E8C1B0] bg-[#FBEDE6] px-5 py-4 text-center text-[15px] text-[#8A3B1F]">
              {error}
            </div>
          ) : null}

          {full ? (
            <div className="mx-auto mt-10 max-w-[500px] rounded-2xl bg-white p-6 shadow-[0_24px_48px_-36px_rgba(45,58,46,0.6)]">
              <p className="mb-4 text-center text-[15.5px] leading-[1.6] text-gray-700">
                This group is full. The next one starts in April. Add your email and you&apos;ll hear first.
              </p>
              <LiveSignup
                id="waitlist"
                endpoint="/api/reason-to-learn"
                trackAs="rtl"
                defaultEmail={email}
                buttonLabel="Tell me about the next group"
                finePrint="One email when the next group opens."
                successTitle="You're on the list."
                successBody={<p>You&apos;ll hear first when sign-ups for the April group open.</p>}
              />
            </div>
          ) : (
          <div className={`mx-auto mt-10 grid max-w-[880px] gap-6 ${isMember ? "" : "md:grid-cols-[1.15fr_0.85fr]"}`}>
            {!isMember ? (
              <div className="relative rounded-3xl border-2 border-forest bg-white p-7 shadow-[0_30px_60px_-40px_rgba(45,58,46,0.7)]">
                <div className="text-[13px] font-semibold uppercase tracking-[0.12em] text-forest">New families</div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-[46px] font-bold leading-none text-ink">${RTL_PRICE.newFull}</span>
                </div>
                <ul className="mt-5 space-y-2.5 text-[15.5px] leading-[1.55] text-gray-700">
                  <li>Six guided weeks, one real project each</li>
                  <li>Weekly live call with me, recorded</li>
                  <li>Private group with personal replies</li>
                  <li>
                    <strong className="text-ink">A full year of the membership</strong>: 120+ guides to keep going
                    after week 6 (${POST_FOUNDER_PRICE_USD} on its own)
                  </li>
                </ul>
                <form action={ACTION} method="post" className="mt-6 space-y-3">
                  <input type="hidden" name="tier" value="new" />
                  {preview ? <input type="hidden" name="preview" value="open" /> : null}
                  <button
                    type="submit"
                    disabled={full}
                    className="w-full rounded-full bg-forest px-6 py-4 text-[16.5px] font-semibold text-white transition hover:bg-forest-dark disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Get your spot, ${RTL_PRICE.newFull}
                  </button>
                </form>
              </div>
            ) : null}

            <div className={`rounded-3xl border border-[#E7E1CF] bg-white/80 p-7 ${isMember ? "mx-auto w-full max-w-[460px] border-2 border-forest bg-white" : ""}`}>
              <div className="text-[13px] font-semibold uppercase tracking-[0.12em] text-forest">
                {isMember ? "Your member price" : "Already a member?"}
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-[46px] font-bold leading-none text-ink">${RTL_PRICE.member}</span>
              </div>
              <p className="mt-4 text-[15.5px] leading-[1.6] text-gray-700">
                You already have the library, so you get everything else: the six guided weeks, the calls, the
                weekly videos and the group.
              </p>
              <form action={ACTION} method="post" className="mt-6">
                <input type="hidden" name="tier" value="member" />
                {preview ? <input type="hidden" name="preview" value="open" /> : null}
                <button
                  type="submit"
                  disabled={full}
                  className={`w-full rounded-full px-6 py-3.5 text-[15.5px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    isMember ? "bg-forest py-4 text-[16.5px] text-white hover:bg-forest-dark" : "border-2 border-forest text-forest-dark hover:bg-[#EEF3EC]"
                  }`}
                >
                  {isMember ? `Get your spot, $${RTL_PRICE.member}` : "Sign in for the member price"}
                </button>
              </form>
            </div>
          </div>

          )}

          <p className="mx-auto mt-8 max-w-[56ch] text-center text-[14.5px] leading-[1.6] text-gray-600">
            Full refund until {RTL_REFUND_LABEL}, the end of week 1. Prices in US dollars. One price covers all
            your kids.
          </p>
        </div>
      </section>

      {/* ── Amelie ───────────────────────────────────────────────────── */}
      <section className="bg-cream">
        <div className="mx-auto grid max-w-[1000px] gap-12 px-6 py-16 md:grid-cols-[0.8fr_1.2fr] md:items-center md:py-20">
          <figure className="mx-auto w-full max-w-[300px] rotate-[-3deg] bg-white p-3 pb-4 shadow-[0_24px_48px_-22px_rgba(45,58,46,0.55)]">
            <div className="relative aspect-square overflow-hidden bg-[#eee]">
              <Image
                src="/images/course/amelie.jpg"
                alt="Amelie, founder of Anywhere Learning"
                fill
                sizes="300px"
                className="object-cover object-[center_20%]"
              />
            </div>
            <figcaption className="mt-3 text-center text-[14px] leading-[1.5] text-gray-600">
              <span className="font-display text-[18px] italic text-forest-dark">Amelie</span>
              <br />
              Former teacher of 15 years, mom of two
            </figcaption>
          </figure>
          <div>
            <h2 className="font-display text-[clamp(1.85rem,4.5vw,2.6rem)] leading-[1.08] tracking-tight">
              Hi, I&apos;m <span className="italic text-forest">Amelie</span>
            </h2>
            <p className="mt-5 text-[16.5px] leading-[1.7] text-gray-700">
              I believe kids learn best when the work is real. When there&apos;s a meal to plan, a story to tell
              or an investor to convince, math and writing stop being chores. They&apos;re just what it takes to get
              the job done, and what they learn that way sticks.
            </p>
            <p className="mt-4 text-[16.5px] leading-[1.7] text-gray-700">
              I also believe you don&apos;t need to be a teacher to do this. You need a good project, a little
              patience, and permission to let it be messy. The guides give you the project. For these six weeks,
              you won&apos;t be doing it alone: I&apos;ll be there every week to answer your questions, help when
              something doesn&apos;t go as planned, and cheer on what your kids make.
            </p>
          </div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────────── */}
      <section>
        <div className="mx-auto max-w-[780px] px-6 py-16 md:py-20">
          <h2 className="text-center font-display text-[clamp(1.85rem,4.5vw,2.6rem)] leading-[1.08] tracking-tight">
            Questions
          </h2>
          <div className="mt-8 divide-y divide-[#E2DCC8] border-y border-[#E2DCC8]">
            {FAQS.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16.5px] font-semibold text-ink">
                  {f.q}
                  <span aria-hidden="true" className="text-[22px] font-normal text-forest transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-[15.5px] leading-[1.7] text-gray-700">{f.a}</p>
              </details>
            ))}
          </div>
          <div className="mt-12 text-center">
            <a
              href="#join"
              className="inline-flex items-center gap-2 rounded-full bg-forest px-8 py-4 text-[17px] font-semibold text-white transition hover:bg-forest-dark"
            >
              {full ? "Join the waitlist" : "Get your spot"} <span aria-hidden="true">&rarr;</span>
            </a>
            <p className="mt-3 text-[14px] text-gray-600">{seatsLine}</p>
          </div>
        </div>
      </section>
    </main>
  );
}
