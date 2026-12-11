/**
 * Creates the `school_invoices` table (a school board or program pays for a
 * family's membership by invoice, in CAD, by EFT). See schema.ts.
 *
 * Additive SQL on purpose, rather than `drizzle-kit push`: this Neon database
 * is shared with the homeschool-planner app, and CREATE TABLE IF NOT EXISTS
 * cannot drop anything. Idempotent, safe to run more than once.
 *
 *   npm run db:create-school-invoices
 */

import { loadEnvConfig } from '@next/env';
loadEnvConfig(process.cwd());

import { neon } from '@neondatabase/serverless';

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is required. Set it in .env.local');
    process.exit(1);
  }
  const sql = neon(process.env.DATABASE_URL);

  await sql`
    CREATE TABLE IF NOT EXISTS school_invoices (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      number integer NOT NULL,
      bill_to text NOT NULL,
      bill_to_address text,
      bill_to_email text,
      po_number text,
      student_name text NOT NULL,
      family_email text NOT NULL,
      amount_cents integer NOT NULL,
      currency text NOT NULL DEFAULT 'cad',
      service_start timestamp NOT NULL,
      service_end timestamp NOT NULL,
      issued_at timestamp NOT NULL DEFAULT now(),
      due_days integer NOT NULL DEFAULT 30,
      paid_at timestamp,
      voided_at timestamp,
      grant_id uuid REFERENCES access_grants(id),
      note text,
      created_at timestamp NOT NULL DEFAULT now()
    )
  `;
  await sql`CREATE UNIQUE INDEX IF NOT EXISTS idx_school_invoices_number ON school_invoices (number)`;
  console.log('✓ school_invoices ready');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
