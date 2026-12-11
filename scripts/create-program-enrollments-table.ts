/**
 * Creates the `program_enrollments` table (one row per family in a paid group
 * program, A Reason to Learn). See schema.ts.
 *
 * Additive SQL on purpose, rather than `drizzle-kit push`: this Neon database
 * is shared with the homeschool-planner app, and CREATE TABLE IF NOT EXISTS
 * cannot drop anything. Idempotent, safe to run more than once.
 *
 *   npm run db:create-program-enrollments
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
    CREATE TABLE IF NOT EXISTS program_enrollments (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      cohort text NOT NULL,
      email text NOT NULL,
      first_name text,
      tier text NOT NULL,
      plan text NOT NULL,
      amount_cents integer NOT NULL,
      stripe_session_id text NOT NULL,
      stripe_subscription_id text,
      grant_id uuid REFERENCES access_grants(id),
      refunded_at timestamp,
      created_at timestamp NOT NULL DEFAULT now()
    )
  `;
  await sql`CREATE UNIQUE INDEX IF NOT EXISTS idx_program_enrollments_session ON program_enrollments (stripe_session_id)`;
  console.log('✓ program_enrollments ready');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
