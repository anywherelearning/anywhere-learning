import type { Metadata } from 'next';
import ProvinceFundingPage, { type ProvinceFundingCopy } from '@/components/funding/ProvinceFundingPage';
import { ALBERTA_PROGRAM_CODES } from '@/lib/alberta';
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

const COPY: ProvinceFundingCopy = {
  eyebrow: 'For Alberta home education families',
  heroLead:
    'Many Alberta programs reimburse online learning memberships. Check with yours, join, and download an itemized receipt that is ready to submit.',
  steps: STEPS,
  visitEyebrow: 'For your facilitator visits',
  visitTitle: 'Something real to show',
  visitTitleAccent: 'at every visit.',
  visitPoints: VISIT_POINTS,
  amelieIntro:
    'I started my teaching career in Cochrane, Alberta, and taught for 15 years before taking a year to travel and homeschool my two kids. We kept going.',
  partnerNoun: 'program',
  codes: ALBERTA_PROGRAM_CODES,
  staffEyebrow: 'Facilitators and coordinators',
  faqs: FAQS,
};

/** /alberta: for Alberta families with supervised home education funding. */
export default function AlbertaPage() {
  return <ProvinceFundingPage copy={COPY} />;
}
