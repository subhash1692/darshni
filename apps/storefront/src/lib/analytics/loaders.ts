"use client";

/**
 * Loads the trackers after consent. No inline <script> tags: the stubs below are part of
 * our bundle and only the vendors' external files are added, so this works under both the
 * catalogue CSP and the nonce/'strict-dynamic' CSP on bag and account pages (ADR-0013).
 */

export const GA4_ID = /^G-[A-Z0-9]{4,15}$/;
export const META_PIXEL_ID = /^\d{10,20}$/;

function addScript(src: string) {
  if (document.querySelector(`script[src="${src}"]`)) return;
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

/** Google tag (gtag.js). Page views on client navigation come from GA4 enhanced measurement. */
export function loadGa4(id: string) {
  if (!GA4_ID.test(id) || window.gtag) return;
  window.dataLayer = window.dataLayer ?? [];
  // gtag.js reads the `arguments` object, not an array, from the data layer.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", id);
  addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`);
}

/** Meta Pixel. Queues calls until fbevents.js arrives, like Meta's own snippet. */
export function loadMetaPixel(id: string) {
  if (!META_PIXEL_ID.test(id) || window.fbq) return;
  type Fbq = ((...args: unknown[]) => void) & {
    queue: unknown[];
    callMethod?: (...args: unknown[]) => void;
    push: unknown;
    loaded: boolean;
    version: string;
  };
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Fbq;
  fbq.queue = [];
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  window.fbq = fbq;
  (window as unknown as { _fbq: Fbq })._fbq = fbq;
  addScript("https://connect.facebook.net/en_US/fbevents.js");
  fbq("init", id);
  fbq("track", "PageView");
}
