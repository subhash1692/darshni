"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef } from "react";
import { consent } from "@/lib/analytics/consent";
import { trackersReady } from "@/lib/analytics/events";
import { loadGa4, loadMetaPixel } from "@/lib/analytics/loaders";

/**
 * Cookie consent and tracker loading (ADR-0014). Nothing is loaded — and no tracking cookie
 * is set — until the visitor chooses "Accept". "Decline" is equally prominent. Renders
 * nothing when no tracker is configured.
 */
export function Analytics({
  ga4Id,
  metaPixelId,
}: {
  ga4Id: string | null;
  metaPixelId: string | null;
}) {
  const state = consent.use();
  const pathname = usePathname();
  const firstPath = useRef<string | null>(null);
  const configured = Boolean(ga4Id || metaPixelId);

  useEffect(() => {
    if (!configured || state !== "granted") return;
    if (ga4Id) loadGa4(ga4Id);
    if (metaPixelId) loadMetaPixel(metaPixelId);
    trackersReady();
  }, [configured, state, ga4Id, metaPixelId]);

  // Meta needs a PageView per client-side navigation (GA4 tracks history changes itself).
  useEffect(() => {
    if (state !== "granted" || !metaPixelId) return;
    if (firstPath.current === null) {
      firstPath.current = pathname; // the initial PageView is sent by loadMetaPixel
      return;
    }
    if (firstPath.current !== pathname) {
      firstPath.current = pathname;
      window.fbq?.("track", "PageView");
    }
  }, [pathname, state, metaPixelId]);

  if (!configured || state !== null) return null;
  return <ConsentBanner />;
}

export function ConsentBanner() {
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-surface p-4 shadow-lg md:p-5"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-4 md:flex-row md:items-center md:gap-8">
        <div className="text-sm leading-relaxed text-ink">
          <h2 id={headingId} className="font-medium">
            Cookies on DARSHNI
          </h2>
          <p className="mt-1 text-ink-muted">
            With your permission we use analytics and advertising cookies (Google Analytics, Meta)
            to understand how our store is used and to show you relevant ads. Essential cookies for
            your bag and account are always on. See our{" "}
            <Link href="/policies/privacy-policy" className="underline underline-offset-2">
              privacy policy
            </Link>
            .
          </p>
        </div>
        <div className="flex shrink-0 gap-3">
          <button
            type="button"
            onClick={() => consent.set("denied")}
            className="h-11 flex-1 border border-ink px-6 text-xs font-medium tracking-[0.2em] text-ink uppercase hover:bg-surface-alt md:flex-none"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => consent.set("granted")}
            className="h-11 flex-1 bg-brand px-6 text-xs font-medium tracking-[0.2em] text-brand-contrast uppercase md:flex-none"
          >
            Accept
          </button>
        </div>
      </div>
    </section>
  );
}

/**
 * Lets visitors change their choice. Withdrawing consent reloads the page so the trackers
 * already running stop immediately.
 */
export function CookiePreferencesButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        const wasGranted = consent.granted();
        consent.reset();
        if (wasGranted) window.location.reload();
      }}
    >
      Cookie preferences
    </button>
  );
}
