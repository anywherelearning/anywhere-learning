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
  weeks: { week: number; dates: string; title: string }[];
}

const SITE = 'https://anywherelearning.co';
const LOGO_CREAM = `${SITE}/email-logo-cream.png`;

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
  weeks,
}: Props) {
  const name = firstName?.trim() || 'there';

  return (
    <Html>
      <Head />
      <Preview>{`You're in. Six weeks of real-world learning start ${runsLabel.split(' to ')[0]}.`}</Preview>
      <Body style={body}>
        <Container style={{ maxWidth: '600px', margin: '0 auto' }}>
          <table role="presentation" cellPadding={0} cellSpacing={0} style={card}>
            <tbody>
              <tr>
                <td style={band}>
                  <Img src={LOGO_CREAM} alt="Anywhere Learning" width="38" style={{ display: 'block', width: '38px', height: 'auto' }} />
                  <div style={eyebrow}>A Reason to Learn · Small group</div>
                  <div style={h1}>You&apos;re in.</div>
                  <div style={subline}>{runsLabel}, 2027</div>
                </td>
              </tr>

              <tr>
                <td style={{ padding: '28px 36px 0' }}>
                  <Text style={p}>Hi {name},</Text>
                  <Text style={{ ...p, margin: '14px 0 0' }}>
                    I&apos;m so glad your family is coming along. For six weeks we&apos;ll do one real project a week
                    together, and by the end your kids will have six things they actually made, wrote, fixed and sold.
                  </Text>
                  <Text style={{ ...p, margin: '14px 0 0' }}>
                    <strong style={{ color: C_INK }}>What happens next:</strong> the week before we start, I&apos;ll
                    send you the link to our private group and the Zoom link for the live calls. Nothing to do until
                    then.
                  </Text>
                </td>
              </tr>

              <tr>
                <td style={{ padding: '22px 36px 0' }}>
                  <div style={label}>The six weeks</div>
                  <table role="presentation" cellPadding={0} cellSpacing={0} style={steps}>
                    <tbody>
                      {weeks.map((w) => (
                        <tr key={w.week}>
                          <td style={num}>{w.week}</td>
                          <td style={stepCell}>
                            <strong style={{ color: C_INK }}>{w.title}</strong>
                            <span style={{ color: C_MUTED }}> · {w.dates}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <Text style={{ ...p, margin: '14px 0 0', fontSize: '15px' }}>
                    Live calls: {callsLabel}, 40 minutes on Zoom. Every call is recorded, so any time zone works.
                  </Text>
                </td>
              </tr>

              {tier === 'new' && signInUrl ? (
                <tr>
                  <td style={{ padding: '26px 36px 0', textAlign: 'center' as const }}>
                    <Text style={{ ...p, textAlign: 'left' as const, margin: '0 0 16px' }}>
                      Your year of the Anywhere Learning membership starts today, so you can look around the
                      library before we begin.
                    </Text>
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
                  </td>
                </tr>
              ) : null}

              <tr>
                <td style={{ padding: '24px 36px 0' }}>
                  <Text style={{ ...p, fontSize: '14px', color: C_MUTED }}>
                    Changed your mind? You get a full refund until {refundLabel}, the end of week 1.
                  </Text>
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
  runsLabel: 'Monday, February 1 to Sunday, March 14',
  callsLabel: 'Tuesdays at 8:00 PM ET',
  refundLabel: 'Sunday, February 7',
  weeks: [
    { week: 1, dates: 'Feb 1 to 7', title: 'Scavenger Hunt Designer' },
    { week: 2, dates: 'Feb 8 to 14', title: 'Kitchen Math & Meal Planning' },
  ],
} satisfies Props;

/* ── "Trail map" tokens (match BasecampReminder) ── */
const FONT_BODY = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif";
const FONT_DISPLAY = "Georgia, 'Times New Roman', serif";

const C_CARD = '#FAF9F6';
const C_INK = '#2F3A2E';
const C_BODY = '#4B5563';
const C_MUTED = '#8A8578';
const C_RULE = '#D8D4C5';
const C_FOREST = '#588157';
const C_PINE = '#2F5D4A';

const body = { backgroundColor: '#EBE9E2', fontFamily: FONT_BODY, margin: 0, padding: '32px 12px' };
const card = { width: '100%', borderCollapse: 'separate' as const, backgroundColor: C_CARD, border: `1px solid ${C_RULE}`, borderRadius: '18px', overflow: 'hidden' as const };
const band = { backgroundColor: C_PINE, padding: '26px 36px 28px', borderTopLeftRadius: '17px', borderTopRightRadius: '17px' };
const eyebrow = { fontSize: '11px', letterSpacing: '0.14em', textTransform: 'uppercase' as const, color: '#E8C99A', fontWeight: 700, margin: '20px 0 0', fontFamily: FONT_BODY };
const h1 = { fontFamily: FONT_DISPLAY, fontSize: '30px', lineHeight: 1.15, color: C_CARD, margin: '8px 0 8px' };
const subline = { fontSize: '15px', lineHeight: 1.5, color: '#DFE8DC', fontFamily: FONT_BODY };
const p = { fontSize: '16px', lineHeight: 1.65, color: C_BODY, margin: 0, fontFamily: FONT_BODY };
const label = { fontSize: '11px', letterSpacing: '0.14em', textTransform: 'uppercase' as const, color: C_FOREST, fontWeight: 700, margin: '0 0 6px', fontFamily: FONT_BODY };
const steps = { width: '100%', borderCollapse: 'collapse' as const };
const num = { width: '30px', verticalAlign: 'top' as const, padding: '8px 0', fontFamily: FONT_DISPLAY, fontSize: '18px', color: C_FOREST, fontWeight: 700 };
const stepCell = { padding: '8px 0', fontSize: '15px', lineHeight: 1.55, color: C_BODY, fontFamily: FONT_BODY, borderBottom: `1px dashed ${C_RULE}` };
const btnCell = { backgroundColor: C_INK, borderRadius: '12px', textAlign: 'center' as const };
const btn = { display: 'inline-block', padding: '16px 34px', fontSize: '16px', fontWeight: 700, color: C_CARD, textDecoration: 'none', lineHeight: 1, fontFamily: FONT_BODY };
const micro = { fontSize: '13px', color: C_MUTED, marginTop: '12px', lineHeight: 1.5, fontFamily: FONT_BODY };
const rule = { height: '1px', lineHeight: '1px', fontSize: 0, backgroundColor: '#E3E0D6', marginBottom: '18px' };
const motto = { fontFamily: FONT_DISPLAY, fontStyle: 'italic' as const, fontSize: '14px', color: C_MUTED };
