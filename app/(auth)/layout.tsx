import ClerkWrapper from "@/components/auth/ClerkWrapper";

/**
 * Auth route group layout. The pages themselves render their own chrome
 * (logo, tagline, "Back to home"), so this layout adds no visuals. It does
 * provide Clerk: public pages don't load clerk-js (see
 * components/auth/AuthState.tsx), so every route that renders Clerk UI or
 * hooks wraps itself in ClerkWrapper.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <ClerkWrapper>{children}</ClerkWrapper>;
}
