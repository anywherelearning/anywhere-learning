'use client';

import { useEffect } from 'react';
import { useAuthState } from '@/components/auth/AuthState';
import { pinterestSetEnhancedMatch } from '@/lib/tracking';

/**
 * Pushes the signed-in user's email into Pinterest's automatic enhanced match
 * so Pinterest can tie browsing sessions to its own users for better attribution
 * and audience quality. Pinterest hashes the email in-browser before sending.
 *
 * Reads the shared auth state, so signed-out visitors never load clerk-js.
 */
export default function PinterestEnhancedMatch() {
  const email = useAuthState().user?.email;

  useEffect(() => {
    if (!email) return;
    pinterestSetEnhancedMatch(email);
  }, [email]);

  return null;
}
