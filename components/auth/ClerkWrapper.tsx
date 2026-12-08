import { ClerkProvider } from '@clerk/nextjs';
import ClerkStateSync from './ClerkStateSync';
import { clerkAppearance } from './clerk-appearance';

/**
 * ClerkProvider for the route groups that render Clerk UI or hooks directly:
 * sign-in/up, /account, checkout success, app-login, app-account. Public
 * marketing pages don't get one (see components/auth/AuthState.tsx), so they
 * never download clerk-js for signed-out visitors.
 *
 * Any route that uses this must also be listed in CLERK_ROUTES in
 * components/auth/AuthState.tsx, or two providers mount and Clerk throws.
 */
export default function ClerkWrapper({ children }: { children: React.ReactNode }) {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  if (!publishableKey) return <>{children}</>;
  return (
    <ClerkProvider publishableKey={publishableKey} appearance={clerkAppearance}>
      <ClerkStateSync />
      {children}
    </ClerkProvider>
  );
}
