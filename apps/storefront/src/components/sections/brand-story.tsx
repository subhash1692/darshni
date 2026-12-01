import type { HomepageSection } from "@darshni/commerce";
import Image from "next/image";
import { site } from "@/lib/site";

type Props = Extract<HomepageSection, { type: "brandStory" }>;

export function BrandStory({ heading, body, image }: Props) {
  return (
    <section aria-labelledby="brand-story" className="bg-emerald text-ivory">
      <div className="mx-auto grid max-w-7xl items-center md:grid-cols-2">
        <div className="relative aspect-[4/5] md:aspect-auto md:h-full md:min-h-[36rem]">
          <Image
            src={image.url}
            alt={image.altText}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="px-6 py-14 md:px-16 md:py-24">
          <p className="font-serif text-lg text-gold italic">{site.tagline}</p>
          <h2 id="brand-story" className="mt-3 font-serif text-4xl leading-tight md:text-5xl">
            {heading}
          </h2>
          <p className="mt-6 max-w-md text-base leading-relaxed text-ivory">{body}</p>
        </div>
      </div>
    </section>
  );
}
