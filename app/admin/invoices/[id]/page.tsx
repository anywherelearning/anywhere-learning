import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { adminEmail } from '@/lib/admin-auth';
import PrintButton from '@/app/(store)/account/receipt/PrintButton';
import { formatMoney, getSchoolInvoice, invoiceLabel, invoiceStatus } from '@/lib/school-invoices';

export const metadata: Metadata = {
  title: 'Invoice',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

function longDate(d: Date): string {
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

/**
 * One school invoice, laid out to print (or save as PDF) on a single letter
 * page, in the same look as the family funding receipt.
 */
export default async function SchoolInvoicePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string }>;
}) {
  if (!(await adminEmail())) notFound();
  const { id } = await params;
  const { ok } = await searchParams;
  const inv = await getSchoolInvoice(id);
  if (!inv) notFound();

  const status = invoiceStatus(inv);
  const label = invoiceLabel(inv.number);
  const due = new Date(inv.issuedAt.getTime() + inv.dueDays * 86400000);
  const amount = formatMoney(inv.amountCents, inv.currency);
  const cur = inv.currency.toUpperCase();
  const months = Math.round((inv.serviceEnd.getTime() - inv.serviceStart.getTime()) / (30.44 * 86400000));

  return (
    <main className="min-h-screen bg-cream px-4 py-10">
      <div className="mx-auto max-w-[760px]">
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3 font-body text-[14px]">
          <Link href="/admin/invoices" className="text-[#3d5c3b] underline">All school invoices</Link>
          <PrintButton />
        </div>
        {ok && <p className="no-print mb-4 rounded-lg bg-[#E6EBDF] px-4 py-3 font-body text-[15px] text-[#3d5c3b]">{ok}</p>}
        {status === 'Void' && (
          <p className="no-print mb-4 rounded-lg bg-[#F6E3DC] px-4 py-3 font-body text-[15px] text-[#8a3b22]">
            This invoice is void. Don&apos;t send it.
          </p>
        )}

        <article className="invoice rounded-[16px] bg-white p-6 sm:p-9 font-body text-[14.5px] text-gray-800 shadow-sm">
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
              <p className="m-0 text-[13px] font-semibold uppercase tracking-[0.14em] text-forest-dark">Invoice</p>
              <p className="m-0 mt-1 text-[13px] text-gray-600">No. {label}</p>
              <p className="m-0 text-[13px] text-gray-600">Issued {longDate(inv.issuedAt)}</p>
              <p className="m-0 text-[13px] text-gray-600">
                {inv.paidAt ? `Paid ${longDate(inv.paidAt)}` : `Due ${longDate(due)}`}
              </p>
            </div>
          </header>

          <section className="grid gap-4 border-b border-gray-200 py-5 sm:grid-cols-2">
            <div>
              <p className="m-0 text-[12px] font-semibold uppercase tracking-[0.12em] text-gray-500">Bill to</p>
              <p className="m-0 mt-1">{inv.billTo}</p>
              {inv.billToAddress && <p className="m-0 whitespace-pre-line text-gray-600">{inv.billToAddress}</p>}
              {inv.billToEmail && <p className="m-0 text-gray-600">{inv.billToEmail}</p>}
            </div>
            <div className="sm:text-right">
              <p className="m-0 text-[12px] font-semibold uppercase tracking-[0.12em] text-gray-500">For</p>
              <p className="m-0 mt-1">Student: {inv.studentName}</p>
              <p className="m-0 text-gray-600">Family account: {inv.familyEmail}</p>
              {inv.poNumber && <p className="m-0 text-gray-600">Your reference: {inv.poNumber}</p>}
            </div>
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
                    <p className="m-0 font-semibold">Anywhere Learning, {months}-month family membership</p>
                    <p className="m-0 mt-1 text-[13.5px] leading-[1.55] text-gray-600">
                      Online education resource: digital membership to a library of 120+ step-by-step, hands-on
                      learning guides for children ages 6 to 14 (math, writing, reading, science, life skills).
                      One membership covers the whole family. No physical goods.
                    </p>
                    <p className="m-0 mt-1 text-[13.5px] text-gray-600">
                      Service period: {longDate(inv.serviceStart)} to {longDate(inv.serviceEnd)}
                    </p>
                  </td>
                  <td className="py-2 text-right whitespace-nowrap">{amount}</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section className="border-t border-gray-200 pt-4">
            <div className="flex justify-between py-1 text-[16px] font-semibold text-gray-900">
              <span>{inv.paidAt ? `Total paid (${cur})` : `Total due (${cur})`}</span>
              <span>{amount}</span>
            </div>
          </section>

          <p className="m-0 mt-6 text-[12.5px] leading-[1.6] text-gray-500">
            {inv.paidAt
              ? `Paid in full on ${longDate(inv.paidAt)}. Thank you.`
              : `Payment by direct deposit (EFT) to the bank account on your vendor file for Anywhere Learning, within ${inv.dueDays} days. Please include ${label} with the payment.`}{' '}
            Questions about this invoice: info@anywherelearning.co
          </p>
        </article>
      </div>
      <style>{`
        @media print {
          /* Print only the invoice: hide everything that is not the invoice
             or one of its ancestors (gift banner, admin links). */
          body *:not(:has(.invoice)):not(.invoice):not(.invoice *) { display: none !important; }
          html, body, body *:has(.invoice) {
            min-height: 0 !important; height: auto !important; margin: 0 !important;
            padding: 0 !important; background: #fff !important; box-shadow: none !important;
          }
          .invoice { box-shadow: none !important; padding: 0 !important; border-radius: 0 !important; break-inside: avoid; }
          @page { size: letter; margin: 0.75in; }
        }
      `}</style>
    </main>
  );
}
