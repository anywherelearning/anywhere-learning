/**
 * Resend dispatcher — one function per outbound transactional email.
 *
 * Active emails:
 *   - sendMembershipWelcomeEmail              → after successful membership signup
 *   - sendAbandonedCheckoutMembershipEmail    → membership checkout expired w/o payment
 *   - sendMembershipRenewalEmail              → 14 days before subscription renewal
 *   - sendTrialMidpointEmail                  → day 7 of a free trial (daily cron)
 *   - sendTrialEndingEmail                    → 3 days before a free trial converts
 *   - sendTrialCanceledEmail                  → free trial canceled (never paid)
 *   - sendMembershipCancellationScheduledEmail → paid member set cancel_at_period_end
 *   - sendSkillsMapDeliveryEmail              → one-time Skills Map purchase
 *   - sendGrantWelcomeEmail                   → prepaid access grant (gift, ESA, co-op)
 *   - sendGrantEndingEmail                    → 14 days before a grant ends
 *   - sendGiftReceiptEmail                    → gift buyer's receipt + printable card
 *   - sendOwnerAlertEmail                     → plain-text alert to the owner inbox
 *   - sendWorkshopConfirmationEmail           → free live workshop signup (/workshop)
 */

import { Resend } from 'resend';
import MembershipWelcome from '@/emails/MembershipWelcome';
import AbandonedCheckoutMembership from '@/emails/AbandonedCheckoutMembership';
import MembershipRenewal from '@/emails/MembershipRenewal';
import TrialEndingReminder from '@/emails/TrialEndingReminder';
import MembershipConverted from '@/emails/MembershipConverted';
import TrialCanceled from '@/emails/TrialCanceled';
import MembershipCancellationScheduled from '@/emails/MembershipCancellationScheduled';
import QuizPlanEmail from '@/emails/QuizPlanEmail';
import TrialMidpoint, { midpointSubject } from '@/emails/TrialMidpoint';
import SkillsMapDelivery from '@/emails/SkillsMapDelivery';
import PaymentFailed from '@/emails/PaymentFailed';
import GrantWelcome, { grantWelcomeSubject } from '@/emails/GrantWelcome';
import GrantEnding from '@/emails/GrantEnding';
import BasecampReminder from '@/emails/BasecampReminder';
import ProgramWelcome from '@/emails/ProgramWelcome';
import BasecampAnnouncement from '@/emails/BasecampAnnouncement';
import GiftReceipt from '@/emails/GiftReceipt';
import WorkshopConfirmation from '@/emails/WorkshopConfirmation';
import WeeklyPick, { weeklySubject } from '@/emails/WeeklyPick';
import type { MonthRecap, WeeklySource } from '@/lib/weekly-pick';
import type { MidpointGuide, MidpointVariant } from '@/lib/trial-midpoint';

function getResend() {
  if (!process.env.RESEND_API_KEY) {
    throw new Error('RESEND_API_KEY environment variable is not set');
  }
  return new Resend(process.env.RESEND_API_KEY);
}

const FROM = 'Anywhere Learning <hello@anywherelearning.co>';
const REPLY_TO = 'info@anywherelearning.co';

/** Welcome email for new members (paid subscription or free trial). */
export async function sendMembershipWelcomeEmail({
  to,
  firstName,
  signInUrl,
  isFounderPhase,
  isTrial,
  trialEndsAt,
  plan,
  firstYearPrice,
}: {
  to: string;
  firstName?: string;
  signInUrl: string;
  isFounderPhase: boolean;
  /** True for free-trial signups, swaps in trial framing ($0 today, ends date). */
  isTrial?: boolean;
  /** ISO date the trial converts. Only used when isTrial. */
  trialEndsAt?: string;
  /** Billing plan — swaps price/interval wording. Defaults to 'annual'. */
  plan?: 'annual' | 'monthly';
  /** Discounted first-year price (e.g. '$79' for the Fall offer). */
  firstYearPrice?: string;
}) {
  const subject = isTrial
    ? `Your free trial is open${firstName ? `, ${firstName}` : ''}. Let's pick your first activity`
    : `You're in${firstName ? `, ${firstName}` : ''}. Let's open your library`;
  return getResend().emails.send({
    from: FROM,
    replyTo: REPLY_TO,
    to,
    subject,
    react: MembershipWelcome({ firstName, signInUrl, isFounderPhase, isTrial, trialEndsAt, plan, firstYearPrice }),
  });
}

/** Quiz result + free flagship guide — sent instantly when the quiz completes. */
export async function sendQuizPlanEmail({
  to,
  archetypeTitle,
  tagline,
  accent,
  saturday,
  guideName,
  guideSlug,
  priceLabel,
  downloadUrl,
}: {
  to: string;
  archetypeTitle: string;
  tagline: string;
  accent: string;
  saturday: string;
  guideName: string;
  guideSlug: string;
  priceLabel: string;
  downloadUrl: string;
}) {
  return getResend().emails.send({
    from: FROM,
    replyTo: REPLY_TO,
    to,
    subject: `A free gift for taking the quiz (it's inside)`,
    react: QuizPlanEmail({
      archetypeTitle,
      tagline,
      accent,
      saturday,
      guideName,
      guideSlug,
      priceLabel,
      downloadUrl,
    }),
  });
}

/** Membership-flow checkout expired without payment. */
export async function sendAbandonedCheckoutMembershipEmail({
  to,
  firstName,
  isFounderPhase,
  resumeUrl,
  spotsLeft,
  plan,
  firstYearPrice,
  holidayPass,
}: {
  to: string;
  firstName?: string;
  isFounderPhase: boolean;
  resumeUrl: string;
  /** Live count of founder spots remaining (100 - active members). Optional. */
  spotsLeft?: number;
  /** Billing plan of the abandoned checkout. Defaults to 'annual'. */
  plan?: 'annual' | 'monthly';
  /** Discounted first-year price that was in their cart (e.g. '$79'). */
  firstYearPrice?: string;
  /** Set while the holiday pass is open and was in their cart. */
  holidayPass?: { freeDays?: number };
}) {
  return getResend().emails.send({
    from: FROM,
    replyTo: REPLY_TO,
    to,
    subject: 'I held your spot at Anywhere Learning',
    react: AbandonedCheckoutMembership({ firstName, isFounderPhase, resumeUrl, spotsLeft, plan, firstYearPrice, holidayPass }),
  });
}

/** Day-7 trial check-in: one guide, sized to what they've done so far. */
export async function sendTrialMidpointEmail({
  to,
  firstName,
  variant,
  guide,
  next,
  done,
  fromTrail,
  kids,
  trialEndDate,
  lateInTrial,
  guideUrl,
  nextUrl,
}: {
  to: string;
  firstName?: string;
  variant: MidpointVariant;
  guide: MidpointGuide;
  next?: MidpointGuide;
  done?: MidpointGuide[];
  fromTrail?: boolean;
  kids: string;
  /** ISO date the trial converts. */
  trialEndDate: string;
  /** True on longer trials, where this lands well past the first few days. */
  lateInTrial?: boolean;
  guideUrl: string;
  nextUrl?: string;
}) {
  return getResend().emails.send({
    from: FROM,
    replyTo: REPLY_TO,
    to,
    subject: midpointSubject(variant, firstName, done?.length ?? 0, lateInTrial),
    react: TrialMidpoint({ firstName, variant, guide, next, done, fromTrail, kids, trialEndDate, lateInTrial, guideUrl, nextUrl }),
  });
}

/** Weekly "one for this week" member email (lib/weekly-pick-run.ts). */
export async function sendWeeklyPickEmail(opts: {
  to: string;
  firstName?: string;
  guide: MidpointGuide;
  source: WeeklySource;
  doneLastWeek: MidpointGuide[];
  quiet: boolean;
  recap: MonthRecap | null;
  kids: string;
  monthTitle: string;
  weekIndex: number;
  guideUrl: string;
  stopUrl: string;
}) {
  const { to, ...props } = opts;
  return getResend().emails.send({
    from: FROM,
    replyTo: REPLY_TO,
    to,
    subject: weeklySubject(props.guide, props.firstName),
    // Mail apps show their own "unsubscribe" for this; the POST variant is the
    // one-click form (RFC 8058) that Gmail and Apple Mail use.
    headers: {
      'List-Unsubscribe': `<${opts.stopUrl}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    },
    react: WeeklyPick(props),
  });
}

/** Trial-ending heads-up, sent when Stripe fires trial_will_end (3 days out). */
export async function sendTrialEndingEmail({
  to,
  firstName,
  isFounderPhase,
  trialEndDate,
  manageUrl,
  homeUrl,
  plan,
  priceOverride,
}: {
  to: string;
  firstName?: string;
  isFounderPhase: boolean;
  /** ISO date string for the trial end / first charge. */
  trialEndDate: string;
  manageUrl: string;
  homeUrl: string;
  /** Billing plan — swaps price/interval wording. Defaults to 'annual'. */
  plan?: 'annual' | 'monthly';
  /** Discounted first charge (e.g. '$79' for the Fall offer). */
  priceOverride?: string;
}) {
  return getResend().emails.send({
    from: FROM,
    replyTo: REPLY_TO,
    to,
    subject: 'Your free trial ends in 3 days. Here\'s exactly what happens',
    react: TrialEndingReminder({ firstName, isFounderPhase, trialEndDate, manageUrl, homeUrl, plan, priceOverride }),
  });
}

/** Conversion confirmation — sent when a free trial converts to a paid membership. */
export async function sendMembershipConvertedEmail({
  to,
  firstName,
  isFounderPhase,
  renewalDate,
  homeUrl,
  manageUrl,
  plan,
  firstYearPrice,
}: {
  to: string;
  firstName?: string;
  isFounderPhase: boolean;
  /** ISO date the membership renews (current paid period end). */
  renewalDate: string;
  homeUrl: string;
  manageUrl: string;
  /** Billing plan — swaps price/interval wording. Defaults to 'annual'. */
  plan?: 'annual' | 'monthly';
  /** Discounted first-year price (e.g. '$79' for the Fall offer). */
  firstYearPrice?: string;
}) {
  const subject = `It's official${firstName ? `, ${firstName}` : ''}. You're a member`;
  return getResend().emails.send({
    from: FROM,
    replyTo: REPLY_TO,
    to,
    subject,
    react: MembershipConverted({ firstName, isFounderPhase, renewalDate, homeUrl, manageUrl, plan, firstYearPrice }),
  });
}

/** Renewal heads-up — sent 14 days before the subscription's currentPeriodEnd. */
export async function sendMembershipRenewalEmail({
  to,
  firstName,
  isFounderPhase,
  renewalDate,
  manageUrl,
  cardBrand,
  cardLast4,
  cardExp,
}: {
  to: string;
  firstName?: string;
  isFounderPhase: boolean;
  /** ISO date string (YYYY-MM-DD or full ISO timestamp). */
  renewalDate: string;
  manageUrl: string;
  /** Card brand on file (Visa / Mastercard / etc). Optional. */
  cardBrand?: string;
  /** Last 4 digits of the card on file. Optional. */
  cardLast4?: string;
  /** Card expiry "MM/YY". Optional. */
  cardExp?: string;
}) {
  return getResend().emails.send({
    from: FROM,
    replyTo: REPLY_TO,
    to,
    subject: 'Your Anywhere Learning membership renews in 14 days',
    react: MembershipRenewal({
      firstName,
      isFounderPhase,
      renewalDate,
      manageUrl,
      cardBrand,
      cardLast4,
      cardExp,
    }),
  });
}

/** Trial-canceled confirmation — the trial ended without payment, nothing charged. */
export async function sendTrialCanceledEmail({
  to,
  firstName,
  plan,
  surveyToken,
}: {
  to: string;
  firstName?: string;
  /** Billing plan the trial was on. */
  plan?: 'annual' | 'monthly';
  /** exit_surveys row id for the one-tap reason links. Omit to hide the survey. */
  surveyToken?: string;
}) {
  return getResend().emails.send({
    from: FROM,
    replyTo: REPLY_TO,
    to,
    subject: 'Your trial is canceled, nothing will be charged',
    react: TrialCanceled({ firstName, plan, surveyToken }),
  });
}

/** Payment-failed note: card declined, library paused, one button to fix it. */
export async function sendPaymentFailedEmail({
  to,
  firstName,
  amount,
  payUrl,
}: {
  to: string;
  firstName?: string;
  /** Formatted amount, e.g. "$79". */
  amount: string;
  /** Stripe hosted invoice page. */
  payUrl: string;
}) {
  return getResend().emails.send({
    from: FROM,
    replyTo: REPLY_TO,
    to,
    subject: "Your payment didn't go through",
    react: PaymentFailed({ firstName, amount, payUrl }),
  });
}

/** Cancellation-scheduled confirmation — access runs to period end, then no billing. */
export async function sendMembershipCancellationScheduledEmail({
  to,
  firstName,
  accessUntil,
  plan,
  manageUrl,
  surveyToken,
}: {
  to: string;
  firstName?: string;
  /** ISO date access runs until (paid period end). */
  accessUntil: string;
  /** Billing plan — swaps "your year" / "your month" wording. */
  plan?: 'annual' | 'monthly';
  manageUrl: string;
  /** exit_surveys row id for the one-tap reason links. Omit to hide the survey. */
  surveyToken?: string;
}) {
  return getResend().emails.send({
    from: FROM,
    replyTo: REPLY_TO,
    to,
    subject: 'Cancellation confirmed, and thank you',
    react: MembershipCancellationScheduled({ firstName, accessUntil, plan, manageUrl, surveyToken }),
  });
}

/** Skills Map one-time purchase: download links + the 72h owner offer. */
export async function sendSkillsMapDeliveryEmail(props: {
  to: string;
  firstName?: string;
  files: { label: string; url: string }[];
  bonus: boolean;
  offerUrl: string;
  offerEndsLabel: string;
}) {
  const { to, ...rest } = props;
  return getResend().emails.send({
    from: FROM,
    replyTo: REPLY_TO,
    to,
    subject: 'Your Future-Ready Skills Map is ready',
    react: SkillsMapDelivery(rest),
  });
}

type GrantSource = 'gift' | 'odyssey' | 'charter' | 'coop' | 'school' | 'comp' | 'program';

/** Welcome for a prepaid access grant (lib/access-grants.ts). */
export async function sendGrantWelcomeEmail(props: {
  to: string;
  firstName?: string;
  signInUrl: string;
  source: GrantSource;
  giftFrom?: string;
  giftMessage?: string;
  months: number;
  endsAt: string;
  extended?: boolean;
}) {
  const { to, ...rest } = props;
  return getResend().emails.send({
    from: FROM,
    replyTo: REPLY_TO,
    to,
    subject: grantWelcomeSubject(rest),
    react: GrantWelcome(rest),
  });
}

/** "Your membership ends on X", once, ~14 days before a grant ends. */
export async function sendGrantEndingEmail(props: {
  to: string;
  firstName?: string;
  endsAt: string;
  source: GrantSource;
  signInUrl: string;
}) {
  const { to, ...rest } = props;
  return getResend().emails.send({
    from: FROM,
    replyTo: REPLY_TO,
    to,
    subject: 'Your Anywhere Learning membership ends in 2 weeks',
    react: GrantEnding(rest),
  });
}

/** "You're in": A Reason to Learn purchase confirmation (lib/program-purchase.ts). */
export async function sendProgramWelcomeEmail(props: { to: string } & Parameters<typeof ProgramWelcome>[0]) {
  const { to, ...rest } = props;
  return getResend().emails.send({
    from: FROM,
    replyTo: REPLY_TO,
    to,
    subject: "You're in: A Reason to Learn starts February 2",
    react: ProgramWelcome(rest),
  });
}

/** "Basecamp is tomorrow", the day before each members' live session. */
export async function sendBasecampReminderEmail(props: {
  to: string;
  firstName?: string;
  dayLabel: string;
  timeLabel: string;
  topic: string;
  zoomUrl: string;
}) {
  const { to, ...rest } = props;
  return getResend().emails.send({
    from: FROM,
    replyTo: REPLY_TO,
    to,
    subject: `Basecamp is tomorrow, ${props.timeLabel}`,
    react: BasecampReminder(rest),
  });
}

/** "Introducing Basecamp", once to every member before the first session. */
export async function sendBasecampAnnouncementEmail(props: {
  to: string;
  firstName?: string;
  dayLabel: string;
  timeLabel: string;
  topic: string;
}) {
  const { to, ...rest } = props;
  return getResend().emails.send({
    from: FROM,
    replyTo: REPLY_TO,
    to,
    subject: 'Introducing Basecamp: live with me, once a month',
    react: BasecampAnnouncement(rest),
  });
}

/** Receipt + printable gift card link for the person who bought a gift. */
export async function sendGiftReceiptEmail(props: {
  to: string;
  firstName?: string;
  recipientName: string;
  recipientEmail: string;
  deliverAt?: string;
  cardUrl: string;
  amountLabel: string;
}) {
  const { to, ...rest } = props;
  return getResend().emails.send({
    from: FROM,
    replyTo: REPLY_TO,
    to,
    subject: rest.deliverAt
      ? `Your gift for ${rest.recipientName} is scheduled (printable card inside)`
      : `Your gift is on its way to ${rest.recipientName} (printable card inside)`,
    react: GiftReceipt(rest),
  });
}

/** Plain-text heads-up to the owner inbox when something needs a human. */
export async function sendOwnerAlertEmail({ subject, text }: { subject: string; text: string }) {
  return getResend().emails.send({
    from: FROM,
    to: REPLY_TO,
    subject: `[Anywhere Learning] ${subject}`,
    text,
  });
}

/** "You're in" for the free live workshop (/workshop). */
export async function sendWorkshopConfirmationEmail({
  to,
  dayLabel,
  timeLabel,
  googleUrl,
  icsUrl,
  zoomUrl,
}: {
  to: string;
  dayLabel: string;
  timeLabel: string;
  googleUrl: string;
  icsUrl: string;
  zoomUrl?: string | null;
}) {
  return getResend().emails.send({
    from: FROM,
    replyTo: REPLY_TO,
    to,
    subject: `You're in: ${dayLabel} at ${timeLabel}`,
    react: WorkshopConfirmation({ dayLabel, timeLabel, googleUrl, icsUrl, zoomUrl }),
  });
}
