import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { adminEmail } from '@/lib/admin-auth';
import {
  SCHOOL_PRICE_CENTS,
  createSchoolInvoice,
  formatMoney,
  invoiceLabel,
  invoiceStatus,
  listSchoolInvoices,
  setInvoicePaid,
  voidInvoice,
} from '@/lib/school-invoices';

export const metadata: Metadata = {
  title: 'School invoices',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

/** Payers seen so far, offered as suggestions in the "Bill to" box. */
const KNOWN_PAYERS = [
  'School District No. 8 (Kootenay Lake), Elev8 DESK',
  'School District No. 47 (qathet), Partners in Education (PIE)',
];

async function create(formData: FormData) {
  'use server';
  if (!(await adminEmail())) notFound();
  const str = (k: string) => String(formData.get(k) ?? '').trim();
  const dollars = Number(str('amount').replace(/[$,\s]/g, ''));
  const result = await createSchoolInvoice({
    billTo: str('billTo'),
    billToAddress: str('billToAddress'),
    billToEmail: str('billToEmail'),
    poNumber: str('poNumber'),
    studentName: str('studentName'),
    familyEmail: str('familyEmail'),
    parentFirstName: str('parentFirstName'),
    parentLastName: str('parentLastName'),
    amountCents: Math.round(dollars * 100),
    serviceStart: new Date(`${str('serviceStart')}T12:00:00`),
    months: Number(str('months') || 12),
    dueDays: Number(str('dueDays') || 30),
    note: str('note'),
    grantNow: formData.get('grantNow') === 'on',
    sendWelcome: formData.get('sendWelcome') === 'on',
  });
  revalidatePath('/admin/invoices');
  if (!result.ok) redirect(`/admin/invoices?error=${encodeURIComponent(result.error)}`);
  const msg = `${invoiceLabel(result.number)} created.${result.grantMessage ? ` ${result.grantMessage}` : ' No access given yet.'}`;
  redirect(`/admin/invoices/${result.id}?ok=${encodeURIComponent(msg)}`);
}

async function markPaid(formData: FormData) {
  'use server';
  if (!(await adminEmail())) notFound();
  const id = String(formData.get('id') ?? '');
  const paid = formData.get('paid') === '1';
  if (id) await setInvoicePaid(id, paid);
  revalidatePath('/admin/invoices');
  redirect(`/admin/invoices?ok=${encodeURIComponent(paid ? 'Marked paid.' : 'Marked unpaid.')}`);
}

async function markVoid(formData: FormData) {
  'use server';
  if (!(await adminEmail())) notFound();
  const id = String(formData.get('id') ?? '');
  if (id) await voidInvoice(id);
  revalidatePath('/admin/invoices');
  redirect(
    `/admin/invoices?ok=${encodeURIComponent('Invoice voided. The family’s access is unchanged: revoke it in Access grants if needed.')}`,
  );
}

function fmt(d: Date | null) {
  return d ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
}

/**
 * /admin/invoices: invoice a school board or program for a family's
 * membership ($119 CAD per family per year) and, in the same step, give the
 * family access through an access grant. Owner-only (404 for anyone else).
 */
export default async function SchoolInvoicesPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  if (!(await adminEmail())) notFound();
  const { ok, error } = await searchParams;

  let invoices: Awaited<ReturnType<typeof listSchoolInvoices>> = [];
  let loadError: string | null = null;
  try {
    invoices = await listSchoolInvoices();
  } catch (err) {
    loadError = err instanceof Error ? err.message : 'Could not load invoices.';
  }
  const unpaid = invoices.filter((i) => ['Unpaid', 'Overdue'].includes(invoiceStatus(i)));
  const owed = unpaid.reduce((s, i) => s + i.amountCents, 0);
  const today = new Date().toISOString().slice(0, 10);

  const input = 'w-full rounded-lg border border-[#D8D4C5] bg-white px-3 py-2 font-body text-[15px] text-[#2F3A2E]';
  const lbl = 'block font-body text-[13px] font-semibold text-[#3d5c3b] mb-1';
  const statusClass: Record<string, string> = {
    Paid: 'bg-[#E6EBDF] text-[#3d5c3b]',
    Unpaid: 'bg-[#FBF3DC] text-[#7a5a1e]',
    Overdue: 'bg-[#F6E3DC] text-[#8a3b22]',
    Void: 'bg-gray-100 text-gray-500',
  };

  return (
    <main className="min-h-screen bg-cream px-4 py-10 font-body text-[#2F3A2E]">
      <div className="mx-auto max-w-[920px]">
        <p className="text-[14px]">
          <Link href="/admin/grants" className="text-[#3d5c3b] underline">Access grants</Link>
        </p>
        <h1 className="mt-2 text-[28px] font-semibold">School invoices</h1>
        <p className="mt-1 text-[15px] text-gray-600">
          For a school board or program that pays for a family: {formatMoney(SCHOOL_PRICE_CENTS, 'cad')} CAD per family
          for 12 months, paid by direct deposit. Families who pay you themselves use the website in USD instead.
          {unpaid.length > 0 && (
            <> {unpaid.length} waiting for payment ({formatMoney(owed, 'cad')} CAD).</>
          )}
        </p>

        {ok && <p className="mt-5 rounded-lg bg-[#E6EBDF] px-4 py-3 text-[15px] text-[#3d5c3b]">{ok}</p>}
        {error && <p className="mt-5 rounded-lg bg-[#F6E3DC] px-4 py-3 text-[15px] text-[#8a3b22]">{error}</p>}

        <form action={create} className="mt-6 grid gap-4 rounded-2xl border border-[#D8D4C5] bg-white p-5 sm:grid-cols-2">
          <h2 className="text-[18px] font-semibold sm:col-span-2">New invoice</h2>

          <div className="sm:col-span-2">
            <label className={lbl} htmlFor="billTo">Bill to (district or program)</label>
            <input id="billTo" name="billTo" required list="payers" className={input} />
            <datalist id="payers">
              {KNOWN_PAYERS.map((p) => <option key={p} value={p} />)}
            </datalist>
          </div>
          <div>
            <label className={lbl} htmlFor="billToAddress">Their address or “Attention:” line (optional)</label>
            <textarea id="billToAddress" name="billToAddress" rows={2} className={input} />
          </div>
          <div className="grid gap-4">
            <div>
              <label className={lbl} htmlFor="billToEmail">Their accounts email (optional)</label>
              <input id="billToEmail" name="billToEmail" type="email" className={input} />
            </div>
            <div>
              <label className={lbl} htmlFor="poNumber">Their PO or request number (optional)</label>
              <input id="poNumber" name="poNumber" className={input} />
            </div>
          </div>

          <div>
            <label className={lbl} htmlFor="studentName">Student’s name (the school needs it)</label>
            <input id="studentName" name="studentName" required className={input} />
          </div>
          <div>
            <label className={lbl} htmlFor="familyEmail">Parent’s email (the account they’ll use)</label>
            <input id="familyEmail" name="familyEmail" type="email" required className={input} />
          </div>
          <div>
            <label className={lbl} htmlFor="parentFirstName">Parent first name (optional)</label>
            <input id="parentFirstName" name="parentFirstName" className={input} />
          </div>
          <div>
            <label className={lbl} htmlFor="parentLastName">Parent last name (optional)</label>
            <input id="parentLastName" name="parentLastName" className={input} />
          </div>

          <div>
            <label className={lbl} htmlFor="amount">Amount (CAD)</label>
            <input id="amount" name="amount" inputMode="decimal" required defaultValue={(SCHOOL_PRICE_CENTS / 100).toFixed(2)} className={input} />
          </div>
          <div>
            <label className={lbl} htmlFor="serviceStart">Access starts</label>
            <input id="serviceStart" name="serviceStart" type="date" required defaultValue={today} className={input} />
          </div>
          <div>
            <label className={lbl} htmlFor="months">Months</label>
            <input id="months" name="months" type="number" min={1} max={36} defaultValue={12} className={input} />
          </div>
          <div>
            <label className={lbl} htmlFor="dueDays">Payment due in (days)</label>
            <input id="dueDays" name="dueDays" type="number" min={0} max={120} defaultValue={30} className={input} />
          </div>
          <div className="sm:col-span-2">
            <label className={lbl} htmlFor="note">Note for you (not on the invoice)</label>
            <input id="note" name="note" className={input} />
          </div>

          <label className="flex items-center gap-2 text-[14px] sm:col-span-2">
            <input type="checkbox" name="grantNow" defaultChecked />
            Give the family access now (no need to wait for the school’s payment)
          </label>
          <label className="flex items-center gap-2 text-[14px] sm:col-span-2">
            <input type="checkbox" name="sendWelcome" defaultChecked />
            Send the family the welcome email with a one-tap sign-in link
          </label>
          <div className="sm:col-span-2">
            <button type="submit" className="rounded-xl bg-[#588157] px-5 py-2.5 text-[15px] font-semibold text-white hover:bg-[#3d5c3b]">
              Create invoice
            </button>
          </div>
        </form>

        <h2 className="mt-10 text-[20px] font-semibold">All invoices</h2>
        {loadError ? (
          <p className="mt-3 text-[14px] text-[#8a3b22]">
            {loadError} If the table doesn&apos;t exist yet, run <code>npm run db:create-school-invoices</code>.
          </p>
        ) : invoices.length === 0 ? (
          <p className="mt-3 text-[14px] text-gray-600">No invoices yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-2xl border border-[#D8D4C5] bg-white">
            <table className="w-full min-w-[760px] text-left text-[14px]">
              <thead className="bg-[#f7f5f0] text-[12px] uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-3 py-2">Invoice</th>
                  <th className="px-3 py-2">Bill to</th>
                  <th className="px-3 py-2">Student</th>
                  <th className="px-3 py-2">Amount</th>
                  <th className="px-3 py-2">Issued</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => {
                  const status = invoiceStatus(inv);
                  return (
                    <tr key={inv.id} className="border-t border-[#EEE9DD] align-top">
                      <td className="px-3 py-2 whitespace-nowrap">
                        <Link href={`/admin/invoices/${inv.id}`} className="font-semibold text-[#3d5c3b] underline">
                          {invoiceLabel(inv.number)}
                        </Link>
                      </td>
                      <td className="px-3 py-2">{inv.billTo}</td>
                      <td className="px-3 py-2">
                        {inv.studentName}
                        <span className="block text-[12px] text-gray-500">{inv.familyEmail}</span>
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap">{formatMoney(inv.amountCents, inv.currency)}</td>
                      <td className="px-3 py-2 whitespace-nowrap">{fmt(inv.issuedAt)}</td>
                      <td className="px-3 py-2">
                        <span className={`rounded-full px-2 py-0.5 text-[12px] font-semibold ${statusClass[status]}`}>{status}</span>
                        {inv.paidAt && <span className="block text-[12px] text-gray-500">{fmt(inv.paidAt)}</span>}
                      </td>
                      <td className="px-3 py-2 text-right whitespace-nowrap">
                        {status !== 'Void' && (
                          <form action={markPaid} className="inline">
                            <input type="hidden" name="id" value={inv.id} />
                            <input type="hidden" name="paid" value={inv.paidAt ? '0' : '1'} />
                            <button type="submit" className="text-[13px] font-semibold text-[#3d5c3b] hover:underline">
                              {inv.paidAt ? 'Mark unpaid' : 'Mark paid'}
                            </button>
                          </form>
                        )}
                        {status !== 'Void' && !inv.paidAt && (
                          <form action={markVoid} className="ml-3 inline">
                            <input type="hidden" name="id" value={inv.id} />
                            <button type="submit" className="text-[13px] font-semibold text-[#8a3b22] hover:underline">
                              Void
                            </button>
                          </form>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
