/**
 * POST /api/facilitators: a home education facilitator or coordinator asks
 * for a free account (/facilitators). Nothing is granted automatically, since
 * anyone could claim to be staff: the owner gets an alert with the details and
 * grants 12 months at /admin/grants (source "School / teacher"), which sends
 * the welcome email with the sign-in link.
 */

import { NextRequest, NextResponse } from 'next/server';
import { strictLimiter, checkRateLimit } from '@/lib/rate-limit';
import { sendOwnerAlertEmail } from '@/lib/resend';

const ROLES: Record<string, string> = {
  facilitator: 'Facilitator',
  coordinator: 'Coordinator or principal',
  other: 'Other home education staff',
};

const clean = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);

export async function POST(req: NextRequest) {
  const limited = await checkRateLimit(req, strictLimiter());
  if (limited) return limited;

  const body = await req.json().catch(() => ({}));
  if (clean(body.website, 200)) return NextResponse.json({ ok: true }); // honeypot

  const name = clean(body.name, 100);
  const email = clean(body.email, 200).toLowerCase();
  const program = clean(body.program, 150);
  const role = ROLES[clean(body.role, 20)] ?? ROLES.other;
  const note = clean(body.note, 1000);

  if (!name || !program || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Please fill in your name, email and program.' }, { status: 400 });
  }

  if (!process.env.RESEND_API_KEY) return NextResponse.json({ ok: true, dev: true });

  try {
    await sendOwnerAlertEmail({
      subject: `Facilitator account request: ${name} (${program})`,
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        `Program: ${program}`,
        `Role: ${role}`,
        note ? `\nNote:\n${note}` : '',
        '',
        'To grant 12 months free: https://anywherelearning.co/admin/grants',
        '(source "School / teacher", 12 months, welcome email on)',
      ].join('\n'),
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[api/facilitators]', err);
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
