import type { HomepageSection } from "@darshni/commerce";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { SectionHeading } from "@/components/ui/section-heading";

type Props = Extract<HomepageSection, { type: "tiles" }>;

export function Tiles({ id, heading, layout, tiles }: Props) {
  const isCategory = layout === "category";
  return (
    <section aria-labelledby={id} className="mx-auto max-w-7xl px-4 py-14 md:px-6 md:py-20">
      <SectionHeading id={id} title={heading} align="center" />
      <ul
        className={cn(
          "grid gap-3 md:gap-6",
          isCategory ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6" : "grid-cols-2 lg:grid-cols-4",
        )}
      >
        {tiles.map((tile) => (
          <li key={tile.title}>
            <Link href={tile.href} className="group block">
              <div
                className={cn(
                  "relative overflow-hidden bg-surface-alt",
                  isCategory ? "aspect-[4/5]" : "aspect-square",
                )}
              >
                <Image
                  src={tile.image.url}
                  alt=""
                  fill
                  sizes={
                    isCategory
                      ? "(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 50vw"
                      : "(min-width: 1024px) 25vw, 50vw"
                  }
                  className="object-cover transition-transform duration-(--duration-slow) ease-brand group-hover:scale-[1.03] motion-reduce:transition-none"
                />
              </div>
              <p className="mt-3 text-center font-serif text-lg text-ink md:text-xl">
                {tile.title}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
