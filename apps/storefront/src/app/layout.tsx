import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { SampleNotice } from "@/components/layout/sample-notice";
import { commerce } from "@/lib/commerce";
import { env } from "@/lib/env";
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

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: { default: `${site.name} — ${site.tagline}`, template: `%s | ${site.name}` },
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: site.name, locale: site.locale },
  robots: env.allowIndexing ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#501C32" };

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  url: env.siteUrl,
  slogan: site.tagline,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [home, mainMenu, footerMenu] = await Promise.all([
    commerce.getHomepage(),
    commerce.getMenu("main"),
    commerce.getMenu("footer"),
  ]);

  return (
    <html lang="en-IN" className={`${display.variable} ${body.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-50 bg-brand px-4 py-2 text-brand-contrast focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        >
          Skip to content
        </a>
        {commerce.name === "fixture" ? <SampleNotice /> : null}
        <AnnouncementBar messages={home.announcements} />
        <Header menu={mainMenu?.items ?? []} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer menu={footerMenu?.items ?? []} />
        <script
          type="application/ld+json"
          // JSON-LD is data, not script; "<" is escaped so content cannot break out of the tag.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}
