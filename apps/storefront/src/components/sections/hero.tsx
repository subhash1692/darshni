import type { HomepageSection } from "@darshni/commerce";
import Image from "next/image";
import Link from "next/link";

type Props = Extract<HomepageSection, { type: "hero" }>;

export function Hero({ eyebrow, heading, body, primaryCta, secondaryCta, image, gallery }: Props) {
  // Portrait product photos crop badly into a wide banner, so wider screens show three side by side.
  const trio = gallery && gallery.length >= 3 ? gallery.slice(0, 3) : null;
  return (
    <section aria-labelledby="hero-heading" className="relative">
      <div className="relative aspect-[4/5] w-full sm:aspect-[16/9] lg:aspect-[16/7]">
        <Image
          src={image.url}
          alt={image.altText}
          fill
          sizes={trio ? "(min-width: 640px) 1px, 100vw" : "100vw"}
          preload
          className={trio ? "object-cover object-top sm:hidden" : "object-cover"}
        />
        {trio ? (
          <div className="absolute inset-0 hidden grid-cols-3 sm:grid">
            {trio.map((photo, i) => (
              <div key={photo.url} className="relative">
                <Image
                  src={photo.url}
                  alt={i === 0 ? photo.altText : ""}
                  fill
                  sizes="34vw"
                  preload={i === 0}
                  className="object-cover object-top"
                />
              </div>
            ))}
          </div>
        ) : null}
        <div className="absolute inset-0 bg-charcoal/45" />
        <div className="absolute inset-0 flex items-end justify-center px-6 pb-14 text-center md:items-center md:pb-0">
          <div className="max-w-2xl text-ivory">
            <p className="text-xs tracking-[0.3em] text-gold uppercase">{eyebrow}</p>
            <h1 id="hero-heading" className="mt-4 font-serif text-5xl leading-[1.05] md:text-7xl">
              {heading}
            </h1>
            <p className="mx-auto mt-4 max-w-md text-base text-ivory md:text-lg">{body}</p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href={primaryCta.href}
                className="inline-flex h-12 min-w-48 items-center justify-center bg-ivory px-8 text-xs font-medium tracking-[0.2em] text-brand uppercase transition-colors hover:bg-sand"
              >
                {primaryCta.label}
              </Link>
              {secondaryCta ? (
                <Link
                  href={secondaryCta.href}
                  className="inline-flex h-12 min-w-48 items-center justify-center border border-ivory px-8 text-xs font-medium tracking-[0.2em] text-ivory uppercase transition-colors hover:bg-ivory/10"
                >
                  {secondaryCta.label}
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
