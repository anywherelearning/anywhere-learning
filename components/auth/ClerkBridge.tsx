'use client';

import { ClerkProvider } from '@clerk/nextjs';
import ClerkStateSync from './ClerkStateSync';
import { clerkAppearance } from './clerk-appearance';

/**
 * Loaded lazily by AuthStateProvider only when the visitor looks signed in
 * and the current route has no ClerkWrapper of its own. Renders no UI: it just
 * boots clerk-js and pushes the member's state into AuthStateProvider.
 */
export default function ClerkBridge() {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  if (!publishableKey) return null;
  return (
    <ClerkProvider publishableKey={publishableKey} appearance={clerkAppearance}>
      <ClerkStateSync />
    </ClerkProvider>
  );
}
