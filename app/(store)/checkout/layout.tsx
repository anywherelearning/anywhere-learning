import ClerkWrapper from "@/components/auth/ClerkWrapper";

// Renders Clerk hooks/UI, so it brings its own ClerkProvider (public pages
// don't have one; see components/auth/AuthState.tsx).
export default function Layout({ children }: { children: React.ReactNode }) {
  return <ClerkWrapper>{children}</ClerkWrapper>;
}
