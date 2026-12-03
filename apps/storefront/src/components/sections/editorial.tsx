import type { HomepageSection } from "@darshni/commerce";
import Image from "next/image";
import Link from "next/link";

type Props = Extract<HomepageSection, { type: "editorial" }>;

export function Editorial({ heading, body, image, cta }: Props) {
  return (
    <section aria-labelledby="editorial" className="mx-auto max-w-7xl px-4 py-14 md:px-6 md:py-24">
      <div className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
        <div className="relative aspect-[16/10] overflow-hidden bg-surface-alt">
          <Image
            src={image.url}
            alt={image.altText}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="max-w-md">
          <p className="text-xs tracking-[0.3em] text-ink-muted uppercase">Journal</p>
          <h2
            id="editorial"
            className="mt-3 font-serif text-4xl leading-tight text-brand md:text-5xl"
          >
            {heading}
          </h2>
          <p className="mt-5 text-base leading-relaxed text-ink-muted">{body}</p>
          <Link
            href={cta.href}
            className="mt-8 inline-block text-xs tracking-[0.18em] text-ink uppercase underline underline-offset-4"
          >
            {cta.label}
          </Link>
        </div>
      </div>
    </section>
  );
}
