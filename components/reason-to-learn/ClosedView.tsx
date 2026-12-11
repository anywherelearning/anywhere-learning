import PageEyebrow from "@/components/shared/PageEyebrow";
import LiveSignup from "@/components/live/LiveSignup";
import { REASON_TO_LEARN } from "@/lib/reason-to-learn";

/** After sign-ups close (Jan 26): the group is running, waitlist for April. */
export default function ClosedView({ email }: { email: string }) {
  return (
    <main className="bg-[#F2EFE4]">
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0"
          style={{ background: "radial-gradient(120% 90% at 50% 0%, #ffffff 0%, #F2EFE4 55%, #EAE7D8 100%)" }}
        />
        <div className="relative mx-auto max-w-[820px] px-6 pb-20 pt-12 text-center md:pt-16">
          <PageEyebrow center className="al-fade">
            Sign-ups are closed
          </PageEyebrow>
          <h1 className="al-rise mt-4 font-display text-[clamp(2.5rem,6vw,4.25rem)] leading-[1.02] tracking-tight text-balance">
            A Reason to <span className="italic text-forest">Learn</span>
          </h1>
          <p className="mt-3 text-[19px] font-medium text-gray-700">{REASON_TO_LEARN.subtitle}</p>
          <p className="mx-auto mt-6 max-w-[54ch] text-[18px] leading-[1.7] text-gray-700">
            This group is underway. The next one starts in April. Add your email and you&apos;ll hear first when
            sign-ups open.
          </p>
          <div className="mx-auto mt-8 max-w-[500px] rounded-2xl bg-white/80 p-6 text-left shadow-[0_24px_48px_-36px_rgba(45,58,46,0.6)]">
            <LiveSignup
              id="waitlist"
              endpoint="/api/reason-to-learn"
              trackAs="rtl"
              defaultEmail={email}
              buttonLabel="Tell me about the next group"
              finePrint="One email when the next group opens."
              successTitle="You're on the list."
              successBody={<p>You&apos;ll hear first when sign-ups for the April group open.</p>}
            />
          </div>
        </div>
      </section>
    </main>
  );
}
