import type { Metadata } from "next";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import InterestView from "@/components/reason-to-learn/InterestView";
import SalesView from "@/components/reason-to-learn/SalesView";
import ClosedView from "@/components/reason-to-learn/ClosedView";
import { REASON_TO_LEARN, rtlMembersOnly, rtlPhase, rtlSeatsLeft, type RtlPhase } from "@/lib/reason-to-learn";

/**
 * /a-reason-to-learn: the 6-week group program (lib/reason-to-learn.ts).
 * One URL for the whole life of the first group, switching on its own:
 *   before Jan 13 -> interest list ("tell me when it opens")
 *   Jan 13 to 26  -> sales page + checkout (15 families)
 *   after Jan 26  -> closed, waitlist for the April group
 * Local dev only: ?preview=interest|members|open|closed shows any state early
 * (members = the Jan 13 to 14 members-only head start).
 * Noindex: it's a short sign-up window shared by email, not a search page.
 */

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: `${REASON_TO_LEARN.name}: ${REASON_TO_LEARN.subtitle} | Anywhere Learning` },
  description:
    "Six weeks of real-world learning at home with Amelie and a small group of families. One guide a week, a weekly live call, personal replies. Starts February 1.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/a-reason-to-learn" },
};

async function viewer(): Promise<{ email: string; isMember: boolean }> {
  try {
    const { currentUser } = await import("@clerk/nextjs/server");
    const u = await currentUser();
    if (!u) return { email: "", isMember: false };
    const { getAccessContextForClerkId } = await import("@/lib/access");
    const ctx = await getAccessContextForClerkId(u.id);
    return { email: u.emailAddresses?.[0]?.emailAddress ?? "", isMember: ctx.tier === "member" };
  } catch {
    return { email: "", isMember: false };
  }
}

export default async function ReasonToLearnPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string; error?: string }>;
}) {
  const sp = await searchParams;
  const previewKey =
    process.env.NODE_ENV !== "production" && ["interest", "members", "open", "closed"].includes(sp.preview ?? "")
      ? sp.preview!
      : null;
  const devPreview: RtlPhase | null = previewKey ? (previewKey === "members" ? "open" : (previewKey as RtlPhase)) : null;
  const phase = devPreview ?? rtlPhase();
  const membersOnly = previewKey ? previewKey === "members" : rtlMembersOnly();
  const { email, isMember } = await viewer();

  return (
    <>
      <SiteHeader />
      {phase === "interest" ? (
        <InterestView email={email} />
      ) : phase === "open" ? (
        <SalesView
          email={email}
          seatsLeft={await rtlSeatsLeft()}
          isMember={isMember}
          error={sp.error?.slice(0, 300)}
          preview={previewKey === "open" || previewKey === "members" ? previewKey : null}
          membersOnly={membersOnly}
        />
      ) : (
        <ClosedView email={email} />
      )}
      <SiteFooter />
    </>
  );
}
