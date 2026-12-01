import type { MenuItem } from "@darshni/commerce";
import { Heart, Search, ShoppingBag, User } from "lucide-react";
import Link from "next/link";
import { DesktopNav } from "./desktop-nav";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";

const iconLink =
  "inline-flex size-11 items-center justify-center text-ink transition-colors hover:text-brand";

export function Header({ menu }: { menu: MenuItem[] }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="relative">
        <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-2 md:h-20 md:px-6">
          <div className="flex items-center">
            <MobileMenu menu={menu} />
            <Link href="/search" className={iconLink} aria-label="Search">
              <Search aria-hidden className="size-5" strokeWidth={1.5} />
            </Link>
          </div>
          <Logo />
          <div className="flex items-center justify-end">
            <Link href="/account" className={`${iconLink} max-md:hidden`} aria-label="Account">
              <User aria-hidden className="size-5" strokeWidth={1.5} />
            </Link>
            <Link href="/wishlist" className={iconLink} aria-label="Wishlist">
              <Heart aria-hidden className="size-5" strokeWidth={1.5} />
            </Link>
            <Link href="/cart" className={iconLink} aria-label="Shopping bag">
              <ShoppingBag aria-hidden className="size-5" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
        <DesktopNav items={menu} />
      </div>
    </header>
  );
}
