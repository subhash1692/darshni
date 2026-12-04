import type { MenuItem } from "@darshni/commerce";
import Link from "next/link";
import { CookiePreferencesButton } from "@/components/analytics/analytics";
import { site } from "@/lib/site";

export function Footer({
  menu,
  cookiePreferences = false,
}: {
  menu: MenuItem[];
  /** Shown when trackers are configured, so visitors can change their consent. */
  cookiePreferences?: boolean;
}) {
  return (
    <footer className="bg-charcoal text-ivory">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-4 md:py-20">
        <div>
          <p className="font-serif text-2xl tracking-[0.35em]">{site.name}</p>
          <p className="mt-3 font-serif text-lg text-gold italic">{site.tagline}</p>
          <ul className="mt-5 flex gap-2" aria-label="DARSHNI on social media">
            {site.social.map((s) => (
              <li key={s.name}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex size-11 items-center justify-center rounded-full border border-ivory/30 text-ivory/85 transition-colors hover:border-gold hover:text-gold"
                >
                  <SocialIcon name={s.name} />
                  <span className="sr-only">{s.name} (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        {menu.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <p className="mb-4 text-xs tracking-[0.18em] text-gold uppercase">{group.title}</p>
            <ul className="space-y-2.5 text-sm">
              {group.items.map((link) => (
                <li key={link.title}>
                  <Link href={link.href} className="text-ivory/85 hover:text-ivory">
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-ivory/15">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-5 text-xs text-ivory/85">
          <p>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
          {cookiePreferences ? (
            <CookiePreferencesButton className="underline underline-offset-2 hover:text-ivory" />
          ) : null}
        </div>
      </div>
    </footer>
  );
}

/** Outline icons in the same style as the site's other icons (lucide, ISC licence). */
function SocialIcon({ name }: { name: string }) {
  const common = {
    "aria-hidden": true,
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  if (name === "Instagram") {
    return (
      <svg {...common}>
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}
