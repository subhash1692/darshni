import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CONSENT_KEY } from "@/lib/analytics/consent";
import { Analytics, CookiePreferencesButton } from "./analytics";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

const trackerScripts = () =>
  [...document.querySelectorAll("script[src]")].map((s) => s.getAttribute("src"));

beforeEach(() => window.localStorage.clear());
afterEach(() => {
  document.head.querySelectorAll("script[src]").forEach((s) => s.remove());
  delete window.gtag;
  delete window.fbq;
  delete window.dataLayer;
});

describe("Analytics", () => {
  it("shows no banner and loads nothing when no tracker is configured", () => {
    render(<Analytics ga4Id={null} metaPixelId={null} />);
    expect(screen.queryByRole("region")).toBeNull();
    expect(trackerScripts()).toEqual([]);
  });

  it("loads nothing until the visitor accepts", async () => {
    const user = userEvent.setup();
    render(<Analytics ga4Id="G-6GT4RZE8MJ" metaPixelId="1234567890123" />);
    expect(screen.getByRole("region", { name: "Cookies on DARSHNI" })).toBeInTheDocument();
    expect(trackerScripts()).toEqual([]);
    expect(window.gtag).toBeUndefined();

    await user.click(screen.getByRole("button", { name: "Accept" }));
    expect(window.localStorage.getItem(CONSENT_KEY)).toBe("granted");
    expect(screen.queryByRole("region")).toBeNull();
    expect(trackerScripts()).toEqual([
      "https://www.googletagmanager.com/gtag/js?id=G-6GT4RZE8MJ",
      "https://connect.facebook.net/en_US/fbevents.js",
    ]);
  });

  it("remembers a decline and loads nothing", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Analytics ga4Id="G-6GT4RZE8MJ" metaPixelId={null} />);
    await user.click(screen.getByRole("button", { name: "Decline" }));
    unmount();

    render(<Analytics ga4Id="G-6GT4RZE8MJ" metaPixelId={null} />);
    expect(screen.queryByRole("region")).toBeNull();
    expect(trackerScripts()).toEqual([]);
  });

  it("asks again from Cookie preferences", async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(CONSENT_KEY, "denied");
    render(
      <>
        <Analytics ga4Id="G-6GT4RZE8MJ" metaPixelId={null} />
        <CookiePreferencesButton />
      </>,
    );
    expect(screen.queryByRole("region")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Cookie preferences" }));
    expect(screen.getByRole("region", { name: "Cookies on DARSHNI" })).toBeInTheDocument();
  });
});
