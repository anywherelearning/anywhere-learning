import { Body, Container, Head, Html, Img, Link, Preview, Text } from '@react-email/components';

interface Props {
  firstName?: string;
  /** 'new' families get a year of membership and a sign-in button. */
  tier: 'new' | 'member';
  /** One-tap sign-in to the library (new families only). */
  signInUrl?: string;
  runsLabel: string;
  callsLabel: string;
  refundLabel: string;
  /** Short call dates, e.g. "Feb 2". */
  callDates: string[];
  /** Optional show-and-tell after week 6, e.g. "Tuesday, March 16 at 8:00 PM ET". */
  wrapUpLabel: string;
  weeks: { week: number; dates: string; title: string; slug: string | null }[];
}

const SITE = 'https://anywherelearning.co';
const LOGO_CREAM = `${SITE}/email-logo-cream.png`;
/** Keep in step with COVER_VERSION in lib/cover.ts. */
const COVER_V = '3';

const POLAROIDS = `${SITE}/images/reason-to-learn/email-polaroids-v2.jpg`;

/**
 * "You're in": sent by the Stripe webhook (lib/program-purchase.ts) the moment
 * a family pays for A Reason to Learn. The private group link and the Zoom
 * link come later, in the welcome email the week before it starts.
 */
export default function ProgramWelcome({
  firstName,
  tier,
  signInUrl,
  runsLabel,
  callsLabel,
  refundLabel,
  callDates,
  wrapUpLabel,
  weeks,
}: Props) {
  const name = firstName?.trim() || 'there';
  const startDay = runsLabel.split(' to ')[0];

  const next = [
    {
      when: 'Today',
      what:
        tier === 'new'
          ? 'Your year of the membership starts now, so you can look around the library before we begin.'
          : 'Nothing to do. You already have the library, so you are all set.',
    },
    {
      when: 'Week of January 25',
      what: 'I send you the link to our private group and the Zoom link for the live calls.',
    },
    {
      when: `${startDay}, 8 PM ET`,
      what: 'Our first call. I walk you through how the six weeks work and week 1. The guide lands in your inbox right after the call.',
    },
  ];

  return (
    <Html>
      <Head>
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,600;0,700;1,400&display=swap"
          rel="stylesheet"
        />
      </Head>
      <Preview>{`You're in. Six weeks of real projects start ${startDay}.`}</Preview>
      <Body style={body}>
        <Container style={{ maxWidth: '600px', margin: '0 auto' }}>
          <table role="presentation" cellPadding={0} cellSpacing={0} style={card}>
            <tbody>
              {/* ── Band ── */}
              <tr>
                <td style={band}>
                  <Img src={LOGO_CREAM} alt="Anywhere Learning" width="38" style={{ display: 'block', width: '38px', height: 'auto' }} />
                  <div style={eyebrow}>A Reason to Learn · Small group</div>
                  <div style={h1}>
                    You&apos;re <span style={{ fontStyle: 'italic', color: '#E8C99A' }}>in.</span>
                  </div>
                  <div style={subline}>{runsLabel}, 2027</div>
                </td>
              </tr>

              {/* ── Three photos (one composed image: tilted polaroids with tape, renders the same in every inbox) ── */}
              <tr>
                <td style={{ padding: 0, backgroundColor: '#F2EFE4' }}>
                  <Img
                    src={POLAROIDS}
                    alt="Three photos as polaroids: a girl shopping from her own list, a family filming their movie, a boy leading a tour"
                    width="598"
                    style={{ display: 'block', width: '100%', maxWidth: '598px', height: 'auto' }}
                  />
                </td>
              </tr>

              {/* ── Hello ── */}
              <tr>
                <td style={{ padding: '30px 36px 0' }}>
                  <Text style={p}>Hi {name},</Text>
                  <Text style={{ ...p, margin: '14px 0 0' }}>
                    I&apos;m so glad your family is coming along. For six weeks we&apos;ll do one real project a week,
                    together with a small group of families. By the end, your kids will have planned a meal, filmed a
                    movie, led a tour, pitched a business idea, and more.
                  </Text>
                </td>
              </tr>

              {/* ── What happens next ── */}
              <tr>
                <td style={{ padding: '28px 36px 0' }}>
                  <div style={h2}>
                    What happens <span style={{ fontStyle: 'italic', color: C_FOREST }}>next</span>
                  </div>
                  <table role="presentation" cellPadding={0} cellSpacing={0} style={{ width: '100%', borderCollapse: 'collapse', marginTop: '14px' }}>
                    <tbody>
                      {next.map((n, i) => (
                        <tr key={n.when}>
                          <td style={{ width: '24px', verticalAlign: 'top', paddingTop: '4px' }}>
                            <div style={i === 0 ? dotOn : dot}>&nbsp;</div>
                          </td>
                          <td style={{ padding: '0 0 14px', verticalAlign: 'top' }}>
                            <div style={whenLabel}>{n.when}</div>
                            <div style={{ ...p, fontSize: '15px' }}>{n.what}</div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {tier === 'new' && signInUrl ? (
                    <div style={{ textAlign: 'center' as const, margin: '6px 0 0' }}>
                      <table role="presentation" cellPadding={0} cellSpacing={0} style={{ margin: '0 auto' }}>
                        <tbody>
                          <tr>
                            <td style={btnCell}>
                              <Link href={signInUrl} style={btn}>Open your library &rarr;</Link>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                      <div style={micro}>This button signs you in. It works once, then use your email to sign in at anywherelearning.co.</div>
                    </div>
                  ) : null}
                </td>
              </tr>

              {/* ── The six weeks: 3 x 2 grid of covers ── */}
              <tr>
                <td style={{ padding: '30px 30px 0' }}>
                  <div style={{ ...h2, padding: '0 6px' }}>
                    The six <span style={{ fontStyle: 'italic', color: C_FOREST }}>weeks</span>
                  </div>
                  <table role="presentation" cellPadding={0} cellSpacing={0} style={{ width: '100%', borderCollapse: 'collapse', marginTop: '14px', tableLayout: 'fixed' as const }}>
                    <tbody>
                      {[weeks.slice(0, 3), weeks.slice(3, 6)].map((row, r) => (
                        <tr key={r}>
                          {row.map((w) => (
                            <td key={w.week} style={{ width: '33.33%', padding: '0 6px 18px', verticalAlign: 'top' }}>
                              {w.slug ? (
                                <Img
                                  src={`${SITE}/products/${w.slug}.jpg?v=${COVER_V}`}
                                  alt={`${w.title} guide cover`}
                                  width="164"
                                  style={{ display: 'block', width: '100%', height: 'auto', borderRadius: '8px', border: `1px solid ${C_RULE}` }}
                                />
                              ) : (
                                <div style={choiceTile}>
                                  <div style={{ fontSize: '40px', lineHeight: 1, fontStyle: 'italic' as const }}>?</div>
                                  <div style={{ fontSize: '13px', fontStyle: 'normal' as const, color: C_INK, fontWeight: 600, marginTop: '10px' }}>Their pick</div>
                                  <div style={{ fontSize: '12px', fontStyle: 'normal' as const, color: C_MUTED, marginTop: '2px' }}>from 120+ guides</div>
                                </div>
                              )}
                              <div style={{ ...weekLabel, marginTop: '8px' }}>Week {w.week}</div>
                              <div style={weekTitle}>{w.title}</div>
                              <div style={{ fontSize: '13px', color: C_MUTED, fontFamily: FONT, marginTop: '2px' }}>{w.dates}</div>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </td>
              </tr>

              {/* ── Live calls ── */}
              <tr>
                <td style={{ padding: '16px 36px 0' }}>
                  <div style={callsCard}>
                    <div style={{ ...whenLabel, color: C_FOREST }}>Live calls</div>
                    <div style={{ ...p, color: C_INK, fontWeight: 600, margin: '4px 0 2px' }}>{callsLabel}, 40 minutes on Zoom</div>
                    <div style={{ ...p, fontSize: '14.5px' }}>
                      Each call walks you through the coming week&apos;s project, and the guide lands in your inbox
                      right after it. Every call is recorded, so any time zone works.
                    </div>
                    <div style={{ marginTop: '12px', lineHeight: '30px' }}>
                      {callDates.map((d) => (
                        <span key={d} style={chip}>{d}</span>
                      ))}
                    </div>
                    <div style={{ ...p, fontSize: '14.5px', marginTop: '8px' }}>
                      <strong style={{ color: C_INK }}>Optional wrap-up:</strong> {wrapUpLabel}, a show-and-tell where each
                      family shares one moment from the six weeks.
                    </div>
                  </div>
                </td>
              </tr>

              {/* ── Good to know ── */}
              <tr>
                <td style={{ padding: '26px 36px 0' }}>
                  <div style={h2}>
                    Good to <span style={{ fontStyle: 'italic', color: C_FOREST }}>know</span>
                  </div>
                  <table role="presentation" cellPadding={0} cellSpacing={0} style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
                    <tbody>
                      {[
                        ['Time', 'Plan on two to four hours a week, whenever suits your family. The calls are optional and recorded.'],
                        ['What you need', 'Nothing special: paper and pens, your kitchen, and a phone or tablet for filming. Each guide tells you what to gather.'],
                        ['The group', 'It\u2019s a private Facebook group. No Facebook? Write to info@anywherelearning.co and we\u2019ll sort it out.'],
                        ['Refunds', `Full refund until ${refundLabel}, the end of week 1. Just write to info@anywherelearning.co.`],
                      ].map(([k, v]) => (
                        <tr key={k}>
                          <td style={{ padding: '10px 0', borderTop: `1px dashed ${C_RULE}`, verticalAlign: 'top' }}>
                            <div style={whenLabel}>{k}</div>
                            <div style={{ ...p, fontSize: '15px' }}>{v}</div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </td>
              </tr>

              <tr>
                <td style={{ padding: '22px 36px 0' }}>
                  <Text style={{ ...p, margin: '0 0 6px' }}>See you in February,</Text>
                  <Img src={`${SITE}/email-fn-amelie.png`} alt="Amelie" width="130" style={{ display: 'block', width: '130px', height: 'auto' }} />
                </td>
              </tr>

              <tr>
                <td style={{ padding: '28px 36px 30px', textAlign: 'center' as const }}>
                  <div style={rule} />
                  <div style={motto}>Meaningful Learning, Wherever You Are</div>
                </td>
              </tr>
            </tbody>
          </table>
        </Container>
      </Body>
    </Html>
  );
}

ProgramWelcome.PreviewProps = {
  firstName: 'Sarah',
  tier: 'new',
  signInUrl: 'https://anywherelearning.co',
  runsLabel: 'Tuesday, February 2 to Tuesday, March 16',
  callsLabel: 'Tuesdays at 8:00 PM ET',
  refundLabel: 'Tuesday, February 9',
  callDates: ['Feb 2', 'Feb 9', 'Feb 16', 'Feb 23', 'Mar 2', 'Mar 9'],
  wrapUpLabel: 'Tuesday, March 16 at 8:00 PM ET',
  weeks: [
    { week: 1, dates: 'Feb 3 to 9', title: 'Scavenger Hunt Designer', slug: 'scavenger-hunt-designer' },
    { week: 2, dates: 'Feb 10 to 16', title: 'Kitchen Math & Meal Planning', slug: 'kitchen-math-challenge' },
    { week: 3, dates: 'Feb 17 to 23', title: 'Mini Movie', slug: 'mini-movie' },
    { week: 4, dates: 'Feb 24 to Mar 2', title: 'Community Tour Guide', slug: 'community-tour-guide' },
    { week: 5, dates: 'Mar 3 to 9', title: 'Shark Tank Style Pitch', slug: 'shark-tank-pitch' },
    { week: 6, dates: 'Mar 10 to 16', title: 'Your kid’s choice', slug: null },
  ],
} satisfies Props;

/* ── Tokens (brand: cream, forest, gold; DM Sans with a system fallback) ── */
const FONT = "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

const C_CARD = '#FAF9F6';
const C_INK = '#2F3A2E';
const C_BODY = '#4B5563';
const C_MUTED = '#8A8578';
const C_RULE = '#D8D4C5';
const C_FOREST = '#588157';
const C_FOREST_DARK = '#3D5C3B';
const C_GOLD = '#B98550';

const body = { backgroundColor: '#EBE9E2', fontFamily: FONT, margin: 0, padding: '32px 12px' };
const card = { width: '100%', borderCollapse: 'separate' as const, backgroundColor: C_CARD, border: `1px solid ${C_RULE}`, borderRadius: '18px', overflow: 'hidden' as const };
const band = { backgroundColor: C_FOREST_DARK, padding: '26px 36px 28px', borderTopLeftRadius: '17px', borderTopRightRadius: '17px' };
const eyebrow = { fontSize: '11px', letterSpacing: '0.14em', textTransform: 'uppercase' as const, color: '#E8C99A', fontWeight: 700, margin: '20px 0 0', fontFamily: FONT };
const h1 = { fontFamily: FONT, fontSize: '38px', fontWeight: 400, lineHeight: 1.1, color: C_CARD, margin: '8px 0 8px', letterSpacing: '-0.01em' };
const subline = { fontSize: '15px', lineHeight: 1.5, color: '#DFE8DC', fontFamily: FONT };
const p = { fontSize: '16px', lineHeight: 1.65, color: C_BODY, margin: 0, fontFamily: FONT };
const h2 = { fontFamily: FONT, fontSize: '24px', fontWeight: 400, lineHeight: 1.2, color: C_INK };
const whenLabel = { fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: C_GOLD, fontWeight: 700, fontFamily: FONT, margin: '0 0 2px' };
const dot = { width: '8px', height: '8px', borderRadius: '10px', border: `2px solid ${C_FOREST}`, backgroundColor: C_CARD, fontSize: 0, lineHeight: 0 };
const dotOn = { ...dot, backgroundColor: C_FOREST };
const weekLabel = { fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: C_MUTED, fontWeight: 700, fontFamily: FONT };
const weekTitle = { fontSize: '15px', lineHeight: 1.3, color: C_INK, fontWeight: 600, fontFamily: FONT, marginTop: '2px' };
const callsCard = { backgroundColor: '#ffffff', border: `1px solid ${C_RULE}`, borderRadius: '14px', padding: '18px 20px' };
const chip = { display: 'inline-block', backgroundColor: '#EEF2EA', color: C_FOREST_DARK, fontSize: '13px', fontWeight: 600, fontFamily: FONT, borderRadius: '999px', padding: '3px 12px', margin: '0 6px 6px 0', lineHeight: '22px' };
const btnCell = { backgroundColor: C_FOREST, borderRadius: '999px', textAlign: 'center' as const };
const btn = { display: 'inline-block', padding: '15px 34px', fontSize: '16px', fontWeight: 700, color: '#ffffff', textDecoration: 'none', lineHeight: 1, fontFamily: FONT };
const micro = { fontSize: '13px', color: C_MUTED, marginTop: '12px', lineHeight: 1.5, fontFamily: FONT };
const rule = { height: '1px', lineHeight: '1px', fontSize: 0, backgroundColor: '#E3E0D6', marginBottom: '18px' };
const motto = { fontFamily: FONT, fontStyle: 'italic' as const, fontSize: '14px', color: C_MUTED };
const choiceTile = { border: `1.5px dashed ${C_GOLD}`, borderRadius: '8px', color: C_GOLD, fontFamily: FONT, backgroundColor: '#FFFDF8', textAlign: 'center' as const, padding: '72px 6px 74px' };
