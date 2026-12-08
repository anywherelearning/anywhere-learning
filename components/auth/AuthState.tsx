'use client';

/**
 * Site-wide auth state WITHOUT loading clerk-js for anonymous visitors.
 *
 * Why (Dec 8 2026 speed pass): ClerkProvider used to wrap the whole app in
 * app/layout.tsx, so every blog/ideas/guides/shop visitor downloaded and ran
 * clerk-js (~1.1 MB of mostly unused JS, the biggest cost on mobile
 * PageSpeed). Almost all of those visitors are signed out.
 *
 * How it works:
 * - Public components (SiteHeader, SaleBanner, exit-intent popup, ...) read
 *   auth from useAuthState(), never from @clerk/nextjs directly.
 * - On mount we read Clerk's own `__client_uat` cookie (not HttpOnly; Clerk
 *   sets it to "0" when signed out and to a timestamp when signed in). No
 *   cookie or "0" => signed out right away, and clerk-js is never fetched.
 * - A signed-in hint lazy-loads <ClerkBridge /> (ClerkProvider + a sync
 *   component) as a SIBLING of the page, so members get the same live
 *   Clerk-backed state as before without the page tree remounting.
 * - Routes that render Clerk UI or hooks directly (sign-in/up, /account,
 *   checkout success, app-login/app-account) wrap themselves in
 *   <ClerkWrapper />. CLERK_ROUTES below must list them: on those paths the
 *   bridge is dropped in the SAME render that mounts the route's provider,
 *   because Clerk throws if two ClerkProviders are ever mounted at once.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';

const hasClerk = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

export interface AuthUser {
  name: string;
  initial: string;
  email: string;
  /** Uploaded profile image, null when the user only has Clerk's identicon. */
  imageUrl: string | null;
  /** publicMetadata.founder, stamped by the Stripe webhook. Cosmetic only. */
  founder: boolean;
}

export interface AuthSnapshot {
  /** False until we know: immediately after mount for signed-out visitors,
   *  after clerk-js loads for signed-in ones. */
  isLoaded: boolean;
  isSignedIn: boolean;
  userId: string | null;
  user: AuthUser | null;
  signOut: (opts?: { redirectUrl?: string }) => Promise<unknown>;
}

async function fallbackSignOut(opts?: { redirectUrl?: string }) {
  window.location.assign(opts?.redirectUrl ?? '/');
}

const LOADING: AuthSnapshot = {
  isLoaded: false,
  isSignedIn: false,
  userId: null,
  user: null,
  signOut: fallbackSignOut,
};

const SIGNED_OUT: AuthSnapshot = { ...LOADING, isLoaded: true };

interface AuthControl {
  publish: (s: AuthSnapshot) => void;
}

/** Paths whose layout renders <ClerkWrapper /> (keep in sync with the
 *  layouts in app/(auth), app/(store)/account, app-account, app-login,
 *  checkout). */
const CLERK_ROUTES = [
  '/sign-in',
  '/sign-up',
  '/sso-callback',
  '/get-started',
  '/account',
  '/app-account',
  '/app-login',
  '/checkout',
];

export function isClerkRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  return CLERK_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`));
}

const AuthStateContext = createContext<AuthSnapshot>(hasClerk ? LOADING : SIGNED_OUT);
export const AuthControlContext = createContext<AuthControl | null>(null);

export function useAuthState(): AuthSnapshot {
  return useContext(AuthStateContext);
}

/** True when Clerk's client cookie says a session exists on this browser. */
function readSignedInHint(): boolean {
  try {
    return document.cookie.split(';').some((part) => {
      const [name, value] = part.trim().split('=');
      return name.startsWith('__client_uat') && !!value && value !== '0';
    });
  } catch {
    return false;
  }
}

// ssr:false keeps @clerk/nextjs + clerk-js out of the server HTML and out of
// the shared client chunks; the chunk is only requested when rendered.
const ClerkBridge = dynamic(() => import('./ClerkBridge'), { ssr: false });

export function AuthStateProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthSnapshot>(hasClerk ? LOADING : SIGNED_OUT);
  const [hint, setHint] = useState<boolean | null>(null);
  const pathname = usePathname();
  const onClerkRoute = isClerkRoute(pathname);

  // Re-read on every navigation: signing in or out on a Clerk route changes
  // the cookie, and the next public page should follow.
  useEffect(() => {
    if (!hasClerk) return;
    setHint(readSignedInHint());
  }, [pathname]);

  // Signed-out visitor on a public page: settle immediately, no clerk-js.
  useEffect(() => {
    if (hint === false && !onClerkRoute) {
      setState((s) => (s.isLoaded && !s.isSignedIn ? s : SIGNED_OUT));
    }
  }, [hint, onClerkRoute]);

  const publish = useCallback((s: AuthSnapshot) => setState(s), []);
  const control = useMemo(() => ({ publish }), [publish]);

  const needBridge = hasClerk && !onClerkRoute && (hint === true || state.isSignedIn);

  return (
    <AuthControlContext.Provider value={control}>
      <AuthStateContext.Provider value={state}>
        {children}
        {needBridge && <ClerkBridge />}
      </AuthStateContext.Provider>
    </AuthControlContext.Provider>
  );
}
