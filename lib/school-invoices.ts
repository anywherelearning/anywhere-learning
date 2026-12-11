/**
 * School invoices: a school board or program pays for a family's membership
 * (Dec 2026 rule: $119 CAD per family per year, only when the school or
 * program pays; families paying themselves stay in USD on the site).
 *
 * Creating an invoice can also give the family their 12 months right away
 * through an access grant (source 'school'), so the family isn't kept
 * waiting while the district's accounts payable runs.
 */

import { db } from '@/lib/db';
import { schoolInvoices } from '@/lib/db/schema';
import { desc, eq, sql } from 'drizzle-orm';
import { grantAccess } from '@/lib/access-grants';

/** The school price, per family per year. */
export const SCHOOL_PRICE_CENTS = 11900;
export const SCHOOL_CURRENCY = 'cad';
export const FIRST_INVOICE_NUMBER = 1001;

export type SchoolInvoice = typeof schoolInvoices.$inferSelect;

export function invoiceLabel(n: number): string {
  return `INV-${n}`;
}

export function formatMoney(cents: number, currency: string): string {
  return (cents / 100).toLocaleString('en-CA', {
    style: 'currency',
    currency: currency.toUpperCase(),
    currencyDisplay: 'narrowSymbol',
  });
}

export function addMonths(from: Date, months: number): Date {
  const d = new Date(from);
  d.setMonth(d.getMonth() + months);
  return d;
}

export interface NewInvoiceInput {
  billTo: string;
  billToAddress?: string;
  billToEmail?: string;
  poNumber?: string;
  studentName: string;
  familyEmail: string;
  parentFirstName?: string;
  parentLastName?: string;
  amountCents: number;
  serviceStart: Date;
  months: number;
  dueDays: number;
  note?: string;
  /** Give the family access now (access grant, source 'school'). */
  grantNow: boolean;
  /** Send the grant's welcome email with the one-tap sign-in link. */
  sendWelcome: boolean;
}

export type NewInvoiceResult =
  | { ok: true; id: string; number: number; grantMessage: string | null }
  | { ok: false; error: string };

export async function createSchoolInvoice(input: NewInvoiceInput): Promise<NewInvoiceResult> {
  const familyEmail = input.familyEmail.trim().toLowerCase();
  if (!input.billTo.trim()) return { ok: false, error: 'Who is paying? Add the district or program name.' };
  if (!input.studentName.trim()) return { ok: false, error: 'Add the student’s name: the school matches the invoice to the student.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(familyEmail)) return { ok: false, error: 'The family email looks wrong.' };
  if (!(input.amountCents > 0)) return { ok: false, error: 'The amount must be more than 0.' };
  if (!(input.months >= 1 && input.months <= 36)) return { ok: false, error: 'Months must be between 1 and 36.' };
  if (Number.isNaN(input.serviceStart.getTime())) return { ok: false, error: 'The start date looks wrong.' };

  const serviceEnd = addMonths(input.serviceStart, input.months);

  let grantId: string | null = null;
  let grantMessage: string | null = null;
  if (input.grantNow) {
    const g = await grantAccess({
      email: familyEmail,
      months: input.months,
      source: 'school',
      firstName: input.parentFirstName || undefined,
      lastName: input.parentLastName || undefined,
      note: `School invoice: ${input.billTo.trim()} (${input.studentName.trim()})`,
      sendEmail: input.sendWelcome,
    });
    if (!g.ok) return { ok: false, error: `Invoice not created. Access grant failed: ${g.error}` };
    grantId = g.grantId;
    const until = g.endsAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    grantMessage = `Family has access through ${until}.${g.emailed ? ' Welcome email sent.' : ''}${g.warning ? ` Warning: ${g.warning}` : ''}`;
  }

  // Next number. A rare race on two simultaneous creates hits the unique
  // index and fails loudly rather than issuing a duplicate number.
  const [{ max }] = await db
    .select({ max: sql<number | null>`max(${schoolInvoices.number})` })
    .from(schoolInvoices);
  const number = Math.max(Number(max ?? 0) + 1, FIRST_INVOICE_NUMBER);

  const [row] = await db
    .insert(schoolInvoices)
    .values({
      number,
      billTo: input.billTo.trim(),
      billToAddress: input.billToAddress?.trim() || null,
      billToEmail: input.billToEmail?.trim() || null,
      poNumber: input.poNumber?.trim() || null,
      studentName: input.studentName.trim(),
      familyEmail,
      amountCents: Math.round(input.amountCents),
      currency: SCHOOL_CURRENCY,
      serviceStart: input.serviceStart,
      serviceEnd,
      dueDays: input.dueDays,
      grantId,
      note: input.note?.trim() || null,
    })
    .returning({ id: schoolInvoices.id, number: schoolInvoices.number });

  return { ok: true, id: row.id, number: row.number, grantMessage };
}

export async function listSchoolInvoices(): Promise<SchoolInvoice[]> {
  return db.select().from(schoolInvoices).orderBy(desc(schoolInvoices.number));
}

export async function getSchoolInvoice(id: string): Promise<SchoolInvoice | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const rows = await db.select().from(schoolInvoices).where(eq(schoolInvoices.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function setInvoicePaid(id: string, paid: boolean): Promise<void> {
  await db.update(schoolInvoices).set({ paidAt: paid ? new Date() : null }).where(eq(schoolInvoices.id, id));
}

export async function voidInvoice(id: string): Promise<void> {
  await db.update(schoolInvoices).set({ voidedAt: new Date() }).where(eq(schoolInvoices.id, id));
}

export function invoiceStatus(inv: SchoolInvoice, now = new Date()): 'Paid' | 'Void' | 'Overdue' | 'Unpaid' {
  if (inv.voidedAt) return 'Void';
  if (inv.paidAt) return 'Paid';
  const due = new Date(inv.issuedAt.getTime() + inv.dueDays * 86400000);
  return due < now ? 'Overdue' : 'Unpaid';
}
