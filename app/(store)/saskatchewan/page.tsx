import type { Metadata } from 'next';
import ProvinceFundingPage, { type ProvinceFundingCopy } from '@/components/funding/ProvinceFundingPage';
import { SASKATCHEWAN_PROGRAM_CODES } from '@/lib/saskatchewan';
import { TRIAL_DAYS } from '@/lib/membership';

export const metadata: Metadata = {
  title: 'Using Your Saskatchewan Home-Based Education Funding',
  description:
    'How Saskatchewan home-based education families can use their division funding for an Anywhere Learning membership: add it to your education plan, join, and keep the receipt.',
  alternates: { canonical: '/saskatchewan' },
  openGraph: {
    title: 'Using Your Saskatchewan Home-Based Education Funding | Anywhere Learning',
    description: 'Real-world learning guides for kids 6 to 14, with a receipt ready for your school division.',
    url: '/saskatchewan',
  },
};

const COPY: ProvinceFundingCopy = {
  eyebrow: 'For Saskatchewan home-based education families',
  heroLead:
    'Most Saskatchewan school divisions give registered home-based families money for learning resources each year. Add Anywhere Learning to your education plan, join, and download a receipt that is ready to submit.',
  steps: [
    {
      title: 'Put it in your education plan',
      body: 'Many divisions only fund resources listed in your written education plan, so add it there. Rules differ from division to division: if you are unsure, ask your home-based education contact first.',
      rot: -1.2,
    },
    {
      title: 'Join the yearly membership',
      body: `Start with ${TRIAL_DAYS} days free, $0 today. If your division gave you a family code, enter it on the payment page.`,
      rot: 0.8,
    },
    {
      title: 'Download your receipt',
      body: 'After your first payment, open Account settings and choose “Receipt for funding.” The membership is charged in US dollars, so send it with the line from your card statement.',
      rot: -0.6,
    },
  ],
  visitEyebrow: 'For your education plan and progress report',
  visitTitle: 'Something real for',
  visitTitleAccent: 'your year-end portfolio.',
  visitPoints: [
    'Every guide names the skills it builds, in plain words you can put in your education plan.',
    'The Learning Record keeps track of what each child has done, guide by guide.',
    'Three levels per guide, so a 7-year-old and a 12-year-old work on the same project.',
    'It sits alongside any approach, from a structured plan to unschooling.',
  ],
  amelieIntro:
    'I started my teaching career in Cochrane, Alberta, and taught for 15 years before taking a year to travel and homeschool my two kids. We kept going.',
  partnerNoun: 'division',
  codes: SASKATCHEWAN_PROGRAM_CODES,
  staffEyebrow: 'Home-based education staff',
  faqs: [
    {
      q: 'Is Anywhere Learning a curriculum?',
      a: 'No. It is a library of 120+ step-by-step guides for real projects you do with your kids: planning a party on a budget, running a market stall, cooking for the family, building and testing. Each one has math, writing, reading or science built into a real task.',
    },
    {
      q: 'How does it fit my written education plan?',
      a: 'Each guide names the skills it builds, so you can list the guides you plan to use. The Learning Record in your account keeps track of what your kids have done, which helps when you put together your annual progress report.',
    },
    {
      q: 'What does the receipt say?',
      a: 'Anywhere Learning, 12-month membership: an online education resource with digital access to a library of hands-on learning guides for children ages 6 to 14, the access dates, the amount paid and a receipt number. If your division needs different wording, write to us.',
    },
    {
      q: 'Why do I need my card statement too?',
      a: 'The membership is charged in US dollars. Divisions that reimburse in Canadian dollars usually ask for the matching line from your credit card or bank statement, which shows exactly what you paid in CAD.',
    },
    {
      q: 'My division pays a set grant without receipts. Do I still need one?',
      a: 'Some divisions pay a set amount and only ask for an outline of what you bought. Your receipt is always in your account if you need it for your records.',
    },
    {
      q: 'What ages is it for?',
      a: 'Kids 6 to 14. Every guide has three levels, so siblings can do the same project together, each at their own level.',
    },
    {
      q: 'What if my division doesn’t fund it?',
      a: `You still get the ${TRIAL_DAYS}-day free trial with nothing charged, and a 14-day money-back guarantee once you are charged.`,
    },
  ],
};

/** /saskatchewan: for Saskatchewan families registered for home-based education. */
export default function SaskatchewanPage() {
  return <ProvinceFundingPage copy={COPY} />;
}
