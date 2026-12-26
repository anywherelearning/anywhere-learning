import type { NextConfig } from "next";
import withBundleAnalyzer from "@next/bundle-analyzer";

const analyze = withBundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

const isDev = process.env.NODE_ENV === "development";

const securityHeaders = [
  // Prevent clickjacking - only allow our own site to frame pages (skip in dev for preview)
  ...(isDev ? [] : [{ key: "X-Frame-Options", value: "SAMEORIGIN" }]),
  // Block MIME-type sniffing (e.g. serving JS disguised as an image)
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Control Referer header leakage
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Force HTTPS for 1 year (includeSubDomains once custom domain is live)
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  // Restrict browser features the site doesn't need
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // Content Security Policy - allow our own content + trusted third parties
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com https://*.clerk.accounts.dev https://clerk.anywherelearning.co https://challenges.cloudflare.com https://www.googletagmanager.com https://www.google-analytics.com https://s.pinimg.com https://ct.pinterest.com https://connect.facebook.net https://www.gstatic.com https://apis.google.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: blob: https://img.clerk.com https://*.anywherelearning.co https://*.public.blob.vercel-storage.com https://*.stripe.com https://www.google-analytics.com https://www.googletagmanager.com https://ct.pinterest.com https://*.pinimg.com https://www.facebook.com https://connect.facebook.net https://www.gstatic.com https://*.googleusercontent.com",
      "frame-src https://js.stripe.com https://*.clerk.accounts.dev https://accounts.anywherelearning.co https://challenges.cloudflare.com https://www.google.com https://www.youtube-nocookie.com",
      "connect-src 'self' https://*.stripe.com https://*.clerk.accounts.dev https://*.clerk.com https://*.anywherelearning.co https://*.upstash.io https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://ct.pinterest.com https://s.pinimg.com https://connect.facebook.net https://www.facebook.com https://www.google.com https://apis.google.com",
      "media-src 'self' https://*.public.blob.vercel-storage.com",
      "worker-src 'self' blob:",
      ...(isDev ? ["frame-ancestors *"] : []),
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  // The step reader reads guide content files and their pictures from disk.
  outputFileTracingIncludes: {
    "/account/view/[slug]": ["./guides/content/*.json"],
    // The Library search reads each guide's vocabulary.
    "/account": ["./guides/content/*.json"],
    "/api/guide-art/[...path]": ["./guides/clipart/wc/*", "./guides/assets/*"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Next 16 enforces this allowlist: any <Image quality={…}> NOT listed here
    // returns HTTP 400 and the image fails to load. Must include every quality
    // value used across the codebase (currently 60/75/80/85/90/95).
    qualities: [60, 75, 80, 85, 90, 95],
    // Local images become an allow-list once localPatterns is set. The first
    // entry keeps every existing query-less local image working; the second
    // permits the cover cache-bust (?v=N). Keep `search` in sync with
    // COVER_VERSION in lib/cover.ts whenever a cover redesign needs a bump.
    localPatterns: [
      { pathname: "/**" },
      { pathname: "/products/**", search: "?v=2" },
      { pathname: "/products/**", search: "?v=3" },
    ],
    remotePatterns: [
      { protocol: "https", hostname: "img.clerk.com" },
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
    ],
  },
  async headers() {
    return [
      {
        // Apply security headers to all routes
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
  async redirects() {
    return [
      {
        // Consolidated into the /guides pillar page (was a duplicate of the same content)
        source: "/blog/real-world-learning-guide",
        destination: "/guides/real-world-learning",
        permanent: true,
      },

      // Retired Nov 2026: merged into Shark Tank Style Pitch.
      {
        source: "/shop/investor-pitch",
        destination: "/shop/shark-tank-pitch",
        permanent: true,
      },

      // Retired Nov 2026: merged into Marketing Campaign Creator.
      {
        source: "/shop/brand-builder",
        destination: "/shop/marketing-campaign",
        permanent: true,
      },

      // Retired Nov 2026: merged into Complaint to Product.
      {
        source: "/shop/product-design-lab",
        destination: "/shop/complaint-to-product",
        permanent: true,
      },
      {
        source: "/shop/customer-discovery",
        destination: "/shop/complaint-to-product",
        permanent: true,
      },

      // Retired Nov 2026: merged into Micro-Business Challenge.
      {
        source: "/shop/community-service-business",
        destination: "/shop/micro-business",
        permanent: true,
      },
      {
        source: "/shop/business-failure-lab",
        destination: "/shop/micro-business",
        permanent: true,
      },

      // Retired Nov 2026: Emotional & Social pass.
      { source: "/shop/disappointment-lab", destination: "/shop/comeback-journal", permanent: true },
      { source: "/shop/kitchen-science-lab", destination: "/shop/bread-lab", permanent: true },
      { source: "/shop/repair-conversation", destination: "/shop/conflict-fix", permanent: true },

      // Retired Nov 2026: AI & Digital pass.
      { source: "/shop/three-ais-one-question", destination: "/shop/hallucination-detective", permanent: true },
      { source: "/shop/deepfake-spotter", destination: "/shop/media-info-check", permanent: true },

      // Retired Nov 2026: Worldschooling pass.
      { source: "/shop/currency-market-math", destination: "/shop/farmers-market-challenge", permanent: true },
      { source: "/shop/people-stories-interview", destination: "/shop/neighbourhood-interview", permanent: true },
      { source: "/shop/everyday-life-comparison", destination: "/shop?track=worldschooling#full-library", permanent: true },
      { source: "/shop/travel-reflection-postcards", destination: "/shop?track=worldschooling#full-library", permanent: true },
      { source: "/shop/street-explorer-map-maker", destination: "/shop/transport-navigation-challenge", permanent: true },

      // Retired seasonal packs (debundled): send to the Outdoor Learning listing.
      {
        source: "/shop/spring-outdoor-pack",
        destination: "/shop?track=outdoor-learning#full-library",
        permanent: true,
      },
      {
        source: "/shop/summer-outdoor-pack",
        destination: "/shop?track=outdoor-learning#full-library",
        permanent: true,
      },
      {
        source: "/shop/fall-outdoor-pack",
        destination: "/shop?track=outdoor-learning#full-library",
        permanent: true,
      },
      {
        source: "/shop/winter-outdoor-pack",
        destination: "/shop?track=outdoor-learning#full-library",
        permanent: true,
      },

      // Retired Nov 2026: merged into Problem-Solver Studio.
      {
        source: "/shop/everyday-redesign",
        destination: "/shop/problem-solver",
        permanent: true,
      },

      // Retired Nov 2026: too close to Travel Day.
      {
        source: "/shop/plan-a-mini-adventure",
        destination: "/shop/travel-day",
        permanent: true,
      },

      // ── Membership pivot: routes that no longer exist ──
      // Old pins, posts, and emails still point at the a-la-carte store.
      // /join folded into the homepage (Aug 2026). These land on #membership,
      // not the top of the page, so anyone following an old membership link
      // arrives at the pricing block they were expecting. The hash is
      // client-side only, so search engines still treat this as "/".
      // Challenge cohort #1 ended Sept 18 2026; the free email course replaces it.
      // Temporary (307) so the URL can come back for a future cohort.
      { source: "/challenge", destination: "/course?source=challenge-page", permanent: false },
      { source: "/join", destination: "/#membership", permanent: true },
      { source: "/membership", destination: "/#membership", permanent: true },
      { source: "/cart", destination: "/#membership", permanent: true },
      { source: "/bundles", destination: "/#membership", permanent: true },
      { source: "/shop/bundles", destination: "/#membership", permanent: true },
      { source: "/shop/master-bundle", destination: "/#membership", permanent: true },
      // Old signed-in library URL moved when account pages were restructured
      { source: "/account/library/:path*", destination: "/library", permanent: true },

      // ── Retired products with no direct successor ──
      { source: "/shop/creative-thinking-pack", destination: "/library", permanent: true },
      // Starter Pack removed (Jul 2026): funnel is now trial → annual membership
      { source: "/shop/starter-pack", destination: "/#membership", permanent: true },

      // ── Bundles removed (Jul 2026): everything is in the membership library now ──
      { source: "/shop/seasonal-bundle", destination: "/shop", permanent: true },
      { source: "/shop/creativity-mega-bundle", destination: "/shop", permanent: true },
      { source: "/shop/real-world-mega-bundle", destination: "/shop", permanent: true },
      { source: "/shop/ai-digital-bundle", destination: "/shop", permanent: true },
      { source: "/shop/real-world-math-bundle", destination: "/shop", permanent: true },
      { source: "/shop/communication-writing-bundle", destination: "/shop", permanent: true },
      { source: "/shop/entrepreneurship-bundle", destination: "/shop", permanent: true },
      { source: "/shop/planning-problem-solving-bundle", destination: "/shop", permanent: true },
      { source: "/shop/worldschooling-mega-bundle", destination: "/shop", permanent: true },
      { source: "/shop/nature-art-bundle", destination: "/shop", permanent: true },
      { source: "/shop/outdoor-toolkit-bundle", destination: "/shop", permanent: true },
      { source: "/shop/outdoor-mega-bundle", destination: "/shop", permanent: true },
      { source: "/shop/nature-bundle", destination: "/shop", permanent: true },
      { source: "/shop/creativity-bundle", destination: "/shop", permanent: true },
      { source: "/shop/real-world-bundle", destination: "/shop", permanent: true },

      // ── Renamed product slugs ──
      { source: "/shop/kitchen-maths-cooking", destination: "/shop/kitchen-math-challenge", permanent: true },
      { source: "/shop/my-small-business-project", destination: "/shop/micro-business", permanent: true },

      // ── Truncated external links (GSC 404s, Jun 2026) ──
      // A cut-off /free-guide link and a mangled "$99/yr" link circulating off-site
      { source: "/free-", destination: "/free-guide", permanent: true },
      { source: "/yr", destination: "/#membership", permanent: true },

      // ── Renamed or retired blog posts ──
      { source: "/blog/homeschool-road-trip", destination: "/blog/homeschool-while-traveling", permanent: true },
      { source: "/blog/worldschool-three-kids", destination: "/blog/worldschool-two-kids", permanent: true },
      { source: "/blog/teach-kids-second-language", destination: "/guides/worldschooling-guide", permanent: true },
    ];
  },
};

export default analyze(nextConfig);
