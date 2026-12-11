import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentUser } from '@clerk/nextjs/server';
import { eq } from 'drizzle-orm';
import type Stripe from 'stripe';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { stripe } from '@/lib/stripe';
import MemberHero from '@/components/account/MemberHero';
import PrintButton from './PrintButton';

export const metadata: Metadata = {
  title: 'Receipt for Home Education Funding',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

/**
 * /account/receipt: an itemized, printable receipt for each paid invoice, worded
 * the way home education funding claims need it (Alberta parent portion, BC
 * DL/home ed, US ESAs): who sold it, what it is, the period it covers, what was
 * paid. Stripe's own receipts only say the price name, which facilitators can't
 * classify. `?inv=<invoice id>` picks one; default is the most recent.
 *
 * `?preview=1` (non-production only) renders a sample receipt.
 */

type ReceiptData = {
  id: string;
  number: string;
  paidOn: string;
  billedName: string;
  billedEmail: string;
  periodStart: string;
  periodEnd: string;
  planLabel: string;
  subtotal: string;
  discount: string | null;
  tax: string | null;
  total: string;
  currency: string;
  paymentLabel: string | null;
};

function longDate(unix: number): string {
  return new Date(unix * 1000).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

function money(cents: number, currency: string): string {
  return `${(cents / 100).toLocaleString('en-US', { style: 'currency', currency: currency.toUpperCase(), currencyDisplay: 'narrowSymbol' })}`;
}

function toReceipt(inv: Stripe.Invoice, fallbackName: string, fallbackEmail: string): ReceiptData {
  const line = inv.lines.data[0];
  const start = line?.period?.start ?? inv.period_start;
  const end = line?.period?.end ?? inv.period_end;
  const months = Math.round((end - start) / (60 * 60 * 24 * 30.4));
  const discountCents = (inv.total_discount_amounts || []).reduce((s, d) => s + d.amount, 0);
  const taxCents = (inv.total_tax_amounts || []).reduce((s, t) => s + t.amount, 0);
  const paidAt = inv.status_transitions?.paid_at ?? inv.created;
  return {
    id: inv.id!,
    number: inv.number || inv.id!,
    paidOn: longDate(paidAt),
    billedName: inv.customer_name || fallbackName,
    billedEmail: inv.customer_email || fallbackEmail,
    periodStart: longDate(start),
    periodEnd: longDate(end),
    planLabel: months >= 11 ? '12-month membership' : months <= 1 ? '1-month membership' : `${months}-month membership`,
    subtotal: money(inv.subtotal, inv.currency),
    discount: discountCents > 0 ? money(discountCents, inv.currency) : null,
    tax: taxCents > 0 ? money(taxCents, inv.currency) : null,
    total: money(inv.amount_paid, inv.currency),
    currency: inv.currency.toUpperCase(),
    paymentLabel: null,
  };
}

const SAMPLE: ReceiptData = {
  id: 'in_sample',
  number: 'AL-0042',
  paidOn: 'December 17, 2026',
  billedName: 'Sample Parent',
  billedEmail: 'parent@example.com',
  periodStart: 'December 17, 2026',
  periodEnd: 'December 17, 2027',
  planLabel: '12-month membership',
  subtotal: '$99.00',
  discount: '$19.80',
  tax: null,
  total: '$79.20',
  currency: 'USD',
  paymentLabel: null,
};

export default async function ReceiptPage({
  searchParams,
}: {
  searchParams: Promise<{ inv?: string; preview?: string }>;
}) {
  const { inv: wanted, preview } = await searchParams;
  let receipts: ReceiptData[] = [];
  let reason: 'none' | 'trial' | null = null;

  if (preview && process.env.VERCEL_ENV !== 'production') {
    receipts = [SAMPLE];
  } else {
    let user: Awaited<ReturnType<typeof currentUser>> = null;
    try {
      user = await currentUser();
    } catch {
      /* Clerk not configured */
    }
    if (!user) redirect('/sign-in');
    const name = user.fullName?.trim() || [user.firstName, user.lastName].filter(Boolean).join(' ').trim() || '';
    const email = user.emailAddresses?.[0]?.emailAddress || '';
    try {
      const row = (await db.select().from(users).where(eq(users.clerkId, user.id)).limit(1))[0];
      if (row?.stripeCustomerId) {
        const list = await stripe.invoices.list({ customer: row.stripeCustomerId, status: 'paid', limit: 24 });
        receipts = list.data.filter((i) => i.amount_paid > 0).map((i) => toReceipt(i, name, email));
        if (!receipts.length && list.data.length) reason = 'trial';
      }
    } catch (err) {
      console.error('[account/receipt]', err);
    }
    if (!receipts.length && !reason) reason = 'none';
  }

  const current = receipts.find((r) => r.id === wanted) || receipts[0];

  return (
    <div className="receipt-page">
      <div className="no-print">
        <MemberHero
          kicker="Settings & billing"
          title="Receipt for funding"
          lede="An itemized receipt to submit to your home education program, school board or funding account."
        />
      </div>
      <div className="mx-auto max-w-[720px] px-4 sm:px-6 pt-6 pb-16">
        {!current ? (
          <div className="rounded-[16px] bg-[#fffdf8] p-6 font-body text-[15px] text-gray-700 shadow-sm">
            {reason === 'trial' ? (
              <p className="m-0">
                Your receipt appears here once your membership starts and your first payment goes through.
                During the free trial there is nothing to claim yet.
              </p>
            ) : (
              <p className="m-0">
                No payments yet on this account. If your membership was a gift or was paid by your program,
                the person or program who paid has the receipt. Need something else?{' '}
                <Link href="/contact" className="text-forest-dark underline">Write to us</Link>.
              </p>
            )}
          </div>
        ) : (
          <>
            <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
              {receipts.length > 1 ? (
                <nav aria-label="Other receipts" className="flex flex-wrap gap-2 font-body text-[13.5px]">
                  {receipts.map((r) => (
                    <Link
                      key={r.id}
                      href={`/account/receipt?inv=${r.id}`}
                      className={`rounded-full px-3 py-1.5 no-underline ${r.id === current.id ? 'bg-forest text-white' : 'bg-[#E6EBDF] text-forest-dark'}`}
                    >
                      {r.paidOn}
                    </Link>
                  ))}
                </nav>
              ) : (
                <span />
              )}
              <PrintButton />
            </div>

            <article className="receipt rounded-[16px] bg-white p-6 sm:p-9 font-body text-[14.5px] text-gray-800 shadow-sm">
              <header className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-200 pb-5">
                <div>
                  <div className="flex items-center gap-2.5" aria-label="Anywhere Learning">
                    <Image src="/logo-icon-transparent.png" alt="" width={48} height={35} className="h-11 w-auto" aria-hidden="true" />
                    <span className="inline-flex items-baseline gap-1">
                      <span className="font-body text-[21px] tracking-wide text-gray-900">anywhere</span>
                      <span className="font-display text-[23px] italic leading-none text-forest-dark">learning</span>
                    </span>
                  </div>
                  <p className="m-0 mt-3 text-[13px] leading-[1.6] text-gray-600">
                    Amelie Drouin, founder
                    <br />
                    British Columbia, Canada
                    <br />
                    info@anywherelearning.co · anywherelearning.co
                  </p>
                </div>
                <div className="text-right">
                  <p className="m-0 text-[13px] font-semibold uppercase tracking-[0.14em] text-forest-dark">Receipt</p>
                  <p className="m-0 mt-1 text-[13px] text-gray-600">No. {current.number}</p>
                  <p className="m-0 text-[13px] text-gray-600">Paid {current.paidOn}</p>
                </div>
              </header>

              <section className="border-b border-gray-200 py-5">
                <p className="m-0 text-[12px] font-semibold uppercase tracking-[0.12em] text-gray-500">Billed to</p>
                <p className="m-0 mt-1">{current.billedName || current.billedEmail}</p>
                {current.billedName && <p className="m-0 text-gray-600">{current.billedEmail}</p>}
              </section>

              <section className="py-5">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="text-[12px] uppercase tracking-[0.12em] text-gray-500">
                      <th className="pb-2 font-semibold">Description</th>
                      <th className="pb-2 text-right font-semibold">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="align-top">
                      <td className="py-2 pr-4">
                        <p className="m-0 font-semibold">Anywhere Learning, {current.planLabel}</p>
                        <p className="m-0 mt-1 text-[13.5px] leading-[1.55] text-gray-600">
                          Online education resource: digital membership to a library of 120+ step-by-step,
                          hands-on learning guides for children ages 6 to 14 (math, writing, reading, science,
                          life skills). Used by parents at home; no physical goods.
                        </p>
                        <p className="m-0 mt-1 text-[13.5px] text-gray-600">
                          Access period: {current.periodStart} to {current.periodEnd}
                        </p>
                      </td>
                      <td className="py-2 text-right whitespace-nowrap">{current.subtotal}</td>
                    </tr>
                  </tbody>
                </table>
              </section>

              <section className="border-t border-gray-200 pt-4">
                {current.discount && (
                  <Row label="Discount" value={`-${current.discount}`} />
                )}
                {current.tax && <Row label="Tax" value={current.tax} />}
                <Row label={`Total paid (${current.currency})`} value={current.total} strong />
              </section>

              <p className="m-0 mt-6 text-[12.5px] leading-[1.6] text-gray-500">
                Paid in full by card.
                {current.currency !== 'CAD' &&
                  ` Charged in ${current.currency === 'USD' ? 'US dollars' : current.currency}: the amount in Canadian dollars, including any currency conversion by your bank, is on your card or bank statement.`}{' '}
                Questions about this receipt: info@anywherelearning.co
              </p>
            </article>

            <p className="no-print mt-5 font-body text-[13.5px] leading-[1.6] text-gray-600">
              Use <strong>Print</strong> and choose “Save as PDF” to get a file you can upload or email.
              {current.currency !== 'CAD' && (
                <>
                  {' '}Claiming in Canadian dollars? Send this receipt together with the line from your card or bank
                  statement for the same date: that line shows exactly what you paid in CAD.
                </>
              )}{' '}
              Each program has its own rules, so check with your facilitator or coordinator about what they reimburse.
            </p>
          </>
        )}
      </div>
      <style>{`
        @media print {
          /* Print only the receipt: hide everything that is not the receipt
             or one of its ancestors (gift banner, site header, hero, footer). */
          body *:not(:has(.receipt)):not(.receipt):not(.receipt *) { display: none !important; }
          html, body, body *:has(.receipt) {
            min-height: 0 !important; height: auto !important; margin: 0 !important;
            padding: 0 !important; background: #fff !important; box-shadow: none !important;
          }
          .receipt { box-shadow: none !important; padding: 0 !important; border-radius: 0 !important; break-inside: avoid; }
          @page { size: letter; margin: 0.75in; }
        }
      `}</style>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between py-1 ${strong ? 'text-[16px] font-semibold text-gray-900' : 'text-gray-700'}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
