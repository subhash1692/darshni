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
