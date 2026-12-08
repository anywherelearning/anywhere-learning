'use client';

import { useContext, useEffect } from 'react';
import { useClerk, useUser } from '@clerk/nextjs';
import { AuthControlContext } from './AuthState';

/**
 * Lives inside a ClerkProvider and copies Clerk's state into the site-wide
 * AuthStateProvider, so components outside the provider (SiteHeader, banners)
 * see the member.
 */
export default function ClerkStateSync() {
  const control = useContext(AuthControlContext);
  const { isLoaded, isSignedIn, user } = useUser();
  const clerk = useClerk();

  useEffect(() => {
    if (!control || !isLoaded) return;
    const signOut = (opts?: { redirectUrl?: string }) => clerk.signOut(opts);
    if (!isSignedIn || !user) {
      control.publish({ isLoaded: true, isSignedIn: false, userId: null, user: null, signOut });
      return;
    }
    const name =
      user.fullName ||
      [user.firstName, user.lastName].filter(Boolean).join(' ') ||
      user.username ||
      'Member';
    // Only treat the avatar as uploaded if the user actually set one; Clerk
    // otherwise returns an identicon we'd rather replace with a letter avatar.
    const imageUrl =
      user.hasImage && !user.imageUrl?.includes('clerk.com/identicon') ? user.imageUrl : null;
    const meta = user.publicMetadata as { founder?: boolean };
    control.publish({
      isLoaded: true,
      isSignedIn: true,
      userId: user.id,
      user: {
        name,
        initial: (name || 'M').trim().charAt(0).toUpperCase(),
        email: user.primaryEmailAddress?.emailAddress || '',
        imageUrl,
        founder: !!meta.founder,
      },
      signOut,
    });
  }, [control, isLoaded, isSignedIn, user, clerk]);

  return null;
}
