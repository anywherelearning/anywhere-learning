import { currentUser } from '@clerk/nextjs/server';

/** Comma-separated ADMIN_EMAILS, defaulting to the owner inbox. */
function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS || 'info@anywherelearning.co')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * The signed-in admin's verified email, or null. Admin pages 404 for anyone
 * else, and every server action re-checks this.
 */
export async function adminEmail(): Promise<string | null> {
  try {
    const u = await currentUser();
    const allowed = adminEmails();
    const match = u?.emailAddresses.find(
      (e) => e.verification?.status === 'verified' && allowed.includes(e.emailAddress.toLowerCase()),
    );
    return match ? match.emailAddress : null;
  } catch {
    return null;
  }
}
