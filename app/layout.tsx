import type { Metadata, Viewport } from "next";
import { Dancing_Script, DM_Sans, Bricolage_Grotesque, JetBrains_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import Script from "next/script";
import SaleBanner from "@/components/shared/SaleBanner";
import ChallengeBanner from "@/components/shared/ChallengeBanner";
import GiftBanner from "@/components/shared/GiftBanner";
import CapacitorProvider from "@/components/mobile/CapacitorProvider";
import MobileTabBar from "@/components/mobile/MobileTabBar";
import NativeHide from "@/components/mobile/NativeHide";
import NativeRedirectGuard from "@/components/mobile/NativeRedirectGuard";
import PinterestTracker from "@/components/analytics/PinterestTracker";
import MetaPixelTracker from "@/components/analytics/MetaPixelTracker";
import AttributionCookie from "@/components/analytics/AttributionCookie";
import PinterestEnhancedMatch from "@/components/analytics/PinterestEnhancedMatch";
import GoogleCustomerReviewsBadge from "@/components/analytics/GoogleCustomerReviewsBadge";
import ImageProtection from "@/components/shared/ImageProtection";
import "./globals.css";

// Dancing Script is NOT used by the marketing site. It is referenced by literal
// family name in a handful of member/mobile surfaces (app-login, app-account,
// NativeLibraryView, NativeAuthGuard, MemberPaywallOverlay, WelcomeTour), which
// works because next/font registers it under its real family name. preload is
// off so the marketing pages, which never render it, don't pay to fetch it.
const displayFont = Dancing_Script({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-display",
  display: "swap",
  preload: false,
});

const bodyFont = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

// Field Study world (member area redesign): a characterful grotesque for
// plate headers and a mono for specimen catalog numbers. Used only by the
// member Field Study surfaces via var(--font-plate)/var(--font-catalog).
const plateFont = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-plate",
  display: "swap",
  // Member Field Study surfaces only (plus two small marketing spots), so
  // public pages don't preload it ahead of their own text (Dec 8 2026 speed pass).
  preload: false,
});

const catalogFont = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-catalog",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: "Real-World Learning Activities for Kids | Anywhere Learning",
    template: "%s | Anywhere Learning",
  },
  description:
    "Real-world activities where the academics and life skills happen in one task. Plan a party, that's fractions and budgeting. No worksheets, low prep. Ages 6-14.",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://anywherelearning.co",
    siteName: "Anywhere Learning",
    title: "Real-World Learning Activities for Kids | Anywhere Learning",
    description:
      "Real-world activities where the academics and life skills happen in one task. Plan a party, that's fractions and budgeting. No worksheets, low prep. Ages 6-14.",
    images: [
      {
        url: "https://anywherelearning.co/og-default.jpg?v=6",
        width: 1200,
        height: 630,
        alt: "Real-World Learning Activities for Kids | Anywhere Learning",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
  },
  verification: {
    other: {
      "p:domain_verify": "5a031867515fed8ef0f33a4809525261",
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#588157",
};

const clerkAppearance = {
  variables: {
    colorPrimary: "#588157",
    colorBackground: "#faf9f6",
    colorText: "#1a1a1a",
    colorInputBackground: "#ffffff",
    borderRadius: "0.5rem",
    fontFamily: "DM Sans, sans-serif",
  },
};

function ClerkWrapper({ children }: { children: React.ReactNode }) {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  if (!publishableKey) {
    return <>{children}</>;
  }
  return (
    <ClerkProvider
      publishableKey={publishableKey}
      appearance={{ ...clerkAppearance, cssLayerName: 'clerk' }}
    >
      {children}
    </ClerkProvider>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://clerk.anywherelearning.co" />
        <link
          rel="alternate"
          type="application/rss+xml"
          href="/feed.xml"
          title="Anywhere Learning Blog"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": "https://anywherelearning.co/#organization",
                  "name": "Anywhere Learning",
                  "alternateName": "anywherelearning.co",
                  "url": "https://anywherelearning.co",
                  "logo": {
                    "@type": "ImageObject",
                    "url": "https://anywherelearning.co/logo-icon-transparent.png",
                    "width": 1200,
                    "height": 867,
                  },
                  "description":
                    "Low-prep activity guides for homeschool and worldschool families. Real-world learning for ages 6-14. Download, open on any device, and follow along with your kids.",
                  "slogan": "Meaningful Learning, Wherever You Are",
                  "email": "info@anywherelearning.co",
                  "founder": {
                    "@type": "Person",
                    // Points at the full Person node on /about (credentials,
                    // alumniOf, knowsAbout, Wikidata). Keep these in sync so
                    // AI engines resolve one Amelie entity, not two.
                    "@id": "https://anywherelearning.co/about#amelie",
                    "name": "Amelie",
                    "url": "https://anywherelearning.co/about",
                    "jobTitle": "Founder",
                    "description":
                      "Former classroom teacher (B.Ed, M.Ed) with 15 years of teaching experience, now a homeschool and worldschool parent.",
                  },
                  "sameAs": [
                    "https://ca.pinterest.com/anywherelearning/",
                    "https://www.instagram.com/anywherelearning",
                    "https://www.facebook.com/anywherelearning.co",
                    "https://www.youtube.com/@Anywhere_Learning",
                    "https://www.teacherspayteachers.com/store/anywhere-learning-studio",
                    "https://www.wikidata.org/wiki/Q139595762",
                  ],
                },
                {
                  "@type": "WebSite",
                  "@id": "https://anywherelearning.co/#website",
                  "url": "https://anywherelearning.co",
                  "name": "Anywhere Learning",
                  "description":
                    "Meaningful Learning, Wherever You Are",
                  "publisher": {
                    "@id": "https://anywherelearning.co/#organization",
                  },
                },
              ],
            }),
          }}
        />
      </head>
      <body
        className={`${bodyFont.variable} ${displayFont.variable} ${plateFont.variable} ${catalogFont.variable} font-[family-name:var(--font-body)] bg-cream text-gray-800 antialiased`}
      >
        <ClerkWrapper>
          <CapacitorProvider>
            <NativeRedirectGuard />
            <ImageProtection />
            <NativeHide><ChallengeBanner /></NativeHide>
            <NativeHide><SaleBanner /></NativeHide>
            <NativeHide><GiftBanner /></NativeHide>
            {children}
            <PinterestEnhancedMatch />
            <AttributionCookie />
            <MobileTabBar />
          </CapacitorProvider>
        </ClerkWrapper>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-WF83M4HF46"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-WF83M4HF46');
          `}
        </Script>
        {/* Ad pixels load once the page is idle (Dec 8 2026 speed pass: mobile
            Lighthouse 60, 580 ms blocking time). Leads still reach Meta through
            the server-side Conversions API, so nothing is lost when a pixel
            event fires before the library is in. */}
        <Script id="pinterest-tag" strategy="lazyOnload">
          {`
            !function(e){if(!window.pintrk){window.pintrk=function(){window.pintrk.queue.push(Array.prototype.slice.call(arguments))};var n=window.pintrk;n.queue=[],n.version="3.0";var t=document.createElement("script");t.async=!0,t.src=e;var r=document.getElementsByTagName("script")[0];r.parentNode.insertBefore(t,r)}}("https://s.pinimg.com/ct/core.js");
            pintrk('load', '2613130206618');
            pintrk('page');
          `}
        </Script>
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            alt=""
            src="https://ct.pinterest.com/v3/?event=init&tid=2613130206618&noscript=1"
          />
        </noscript>
        <Script id="meta-pixel" strategy="lazyOnload">
          {`
            !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '1048095041182252');
            fbq('track', 'PageView');
          `}
        </Script>
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            alt=""
            src="https://www.facebook.com/tr?id=1048095041182252&ev=PageView&noscript=1"
          />
        </noscript>
        <PinterestTracker />
        <MetaPixelTracker />
        <GoogleCustomerReviewsBadge />
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
