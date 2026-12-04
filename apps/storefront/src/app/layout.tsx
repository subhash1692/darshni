import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import { Analytics } from "@/components/analytics/analytics";
import { CartProvider } from "@/components/cart/cart-context";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { SampleNotice } from "@/components/layout/sample-notice";
import { JsonLd } from "@/components/json-ld";
import { commerce } from "@/lib/commerce";
import { env } from "@/lib/env";
import { optional } from "@/lib/resilience";
import { robots } from "@/lib/seo";
import { site } from "@/lib/site";
import "./globals.css";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const body = DM_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });

/**
 * Pages built from Shopify data refresh at least every 5 minutes (ISR). Next.js does not
 * derive this from the Storefront API requests (they are POSTs), so it is declared here and
 * inherited by every route; webhooks (ADR-0012) refresh sooner.
 */
export const revalidate = 300;

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: { default: `${site.name} — ${site.tagline}`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { type: "website", siteName: site.name, locale: site.locale },
  robots: robots(true),
};

/** Used if the store has no main menu yet, so navigation is never empty. */
const FALLBACK_MENU = [{ title: "Shop all", href: "/collections/all", items: [] }];

export const viewport: Viewport = { themeColor: "#720B25" };

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  url: env.siteUrl,
  slogan: site.tagline,
  sameAs: site.social.map((s) => s.href),
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Navigation must never take the whole site down: fall back if Shopify is unavailable.
  const [home, mainMenu, footerMenu] = await Promise.all([
    commerce.getHomepage(),
    optional(commerce.getMenu("main"), null, "main menu"),
    optional(commerce.getMenu("footer"), null, "footer menu"),
  ]);

  return (
    <html lang="en-IN" className={`${display.variable} ${body.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <CartProvider>
          <a
            href="#main"
            className="sr-only z-50 bg-brand px-4 py-2 text-brand-contrast focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
          >
            Skip to content
          </a>
          {commerce.name === "fixture" ? (
            <SampleNotice scope="all" />
          ) : home.isSample ? (
            <SampleNotice scope="homepage" />
          ) : null}
          <AnnouncementBar messages={home.announcements} />
          <Header menu={mainMenu?.items.length ? mainMenu.items : FALLBACK_MENU} />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer
            menu={footerMenu?.items ?? []}
            cookiePreferences={Boolean(env.analytics.ga4Id || env.analytics.metaPixelId)}
          />
          <CartDrawer />
        </CartProvider>
        <Analytics ga4Id={env.analytics.ga4Id} metaPixelId={env.analytics.metaPixelId} />
        <JsonLd data={organizationJsonLd} />
      </body>
    </html>
  );
}
