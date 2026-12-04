/**
 * Quiet link to our Kit Creator Network recommendations page, shown on
 * signup thank-you screens. Site signups go through the Kit API, so Kit's
 * own post-signup recommendation popup never appears; this link is the only
 * place our picks get views, which is what earns recommendations back.
 */
export const KIT_RECOMMENDATIONS_URL = "https://anywherelearning.kit.com/recommendations";

export default function KitRecommendationsLink({
  dark = false,
  className = "mt-5",
}: {
  dark?: boolean;
  className?: string;
}) {
  return (
    <p className={`${className} text-[13.5px] ${dark ? "text-cream/70" : "text-gray-500"}`}>
      <a
        href={KIT_RECOMMENDATIONS_URL}
        target="_blank"
        rel="noopener"
        className={`underline underline-offset-2 ${
          dark ? "decoration-cream/30 hover:text-cream" : "decoration-gray-300 hover:text-forest-dark"
        }`}
      >
        A few other newsletters I read and recommend to parents
      </a>
    </p>
  );
}
