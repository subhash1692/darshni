import Link from "next/link";
import type { Link as LinkData } from "@darshni/commerce";

export function SectionHeading({
  id,
  title,
  link,
  align = "left",
}: {
  id: string;
  title: string;
  link?: LinkData | undefined;
  align?: "left" | "center";
}) {
  return (
    <div
      className={
        align === "center"
          ? "mb-8 text-center md:mb-12"
          : "mb-6 flex items-end justify-between gap-4 md:mb-10"
      }
    >
      <h2 id={id} className="font-serif text-3xl leading-tight text-brand md:text-4xl">
        {title}
      </h2>
      {link ? (
        <Link
          href={link.href}
          className="shrink-0 text-xs tracking-[0.15em] text-ink uppercase underline-offset-4 hover:underline"
        >
          {align === "left" ? "View all" : link.label}
          <span className="sr-only"> — {link.label}</span>
        </Link>
      ) : null}
    </div>
  );
}
