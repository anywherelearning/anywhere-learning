import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import PageEyebrow from "@/components/shared/PageEyebrow";
import { stripe } from "@/lib/stripe";
import { RTL_CALLS_LABEL, RTL_REFUND_LABEL, REASON_TO_LEARN } from "@/lib/reason-to-learn";

export const metadata: Metadata = {
  title: "You're in: A Reason to Learn",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/** /a-reason-to-learn/thanks: after Stripe checkout for the group program. */
export default async function ReasonToLearnThanksPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;
  let paid = false;
  let firstName = "";
  let tier = "new";
  if (session_id?.startsWith("cs_")) {
    try {
      const s = await stripe.checkout.sessions.retrieve(session_id);
      paid = s.metadata?.kind === "rtl" && s.payment_status === "paid";
      firstName = s.customer_details?.name?.trim().split(/\s+/)[0] || "";
      tier = s.metadata?.tier || "new";
    } catch {
      paid = false;
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="bg-[#F2EFE4] px-6 pb-20 pt-12 md:pt-16">
        <div className="mx-auto max-w-[640px] text-center">
          {paid ? (
            <>
              <PageEyebrow center>A Reason to Learn · {REASON_TO_LEARN.runsLabel}</PageEyebrow>
              <h1 className="mt-4 font-display text-[clamp(2.3rem,6vw,3.6rem)] leading-[1.05] tracking-tight">
                You&apos;re in{firstName ? `, ${firstName}` : ""}.
              </h1>
              <p className="mx-auto mt-5 max-w-[50ch] text-[18px] leading-[1.7] text-gray-700">
                I&apos;m so glad your family is coming along. A confirmation is on its way to your inbox.
              </p>
              <div className="mx-auto mt-8 rounded-2xl bg-white p-6 text-left shadow-[0_24px_48px_-36px_rgba(45,58,46,0.6)]">
                <div className="text-[13px] font-semibold uppercase tracking-[0.12em] text-forest">What happens next</div>
                <ul className="mt-3 space-y-3 text-[15.5px] leading-[1.6] text-gray-700">
                  {tier === "new" ? (
                    <li>
                      <strong className="text-ink">Your year of the membership starts today.</strong> The email has a
                      button that signs you straight into the library.
                    </li>
                  ) : null}
                  <li>
                    <strong className="text-ink">The week before we start</strong>, I&apos;ll send the link to our
                    private group and the Zoom link for the calls ({RTL_CALLS_LABEL}).
                  </li>
                  <li>
                    <strong className="text-ink">Tuesday, February 2 at 8 PM ET</strong>, our first call. Week 1&apos;s guide lands in your
                    inbox right after the call.
                  </li>
                </ul>
                <p className="mt-5 text-[14px] leading-[1.6] text-gray-500">
                  Full refund until {RTL_REFUND_LABEL}. Questions? Write to{" "}
                  <a className="text-forest underline" href="mailto:info@anywherelearning.co">
                    info@anywherelearning.co
                  </a>
                  .
                </p>
              </div>
              {tier === "new" ? null : (
                <Link href="/account" className="mt-8 inline-block text-[15.5px] font-semibold text-forest underline">
                  Back to your library
                </Link>
              )}
            </>
          ) : (
            <>
              <h1 className="font-display text-[34px] leading-tight">We couldn&apos;t find that sign-up.</h1>
              <p className="mt-4 text-[17px] leading-relaxed text-gray-600">
                If you just paid, your confirmation is on its way to your inbox. Nothing there after a few minutes?
                Write to{" "}
                <a className="text-forest underline" href="mailto:info@anywherelearning.co">
                  info@anywherelearning.co
                </a>{" "}
                and I&apos;ll sort it out.
              </p>
            </>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
