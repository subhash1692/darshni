import type { Collection, HomepageSection } from "@darshni/commerce";
import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/section-heading";
import { commerce } from "@/lib/commerce";
import { optional } from "@/lib/resilience";

type Props = Extract<HomepageSection, { type: "collections" }>;

export async function Collections({ heading, collectionHandles }: Props) {
  const collections = (
    await Promise.all(
      collectionHandles.map((h) =>
        optional(commerce.getCollection(h), null, `homepage collection ${h}`),
      ),
    )
  ).filter((c): c is Collection => c !== null);
  if (collections.length === 0) return null;

  return (
    <section aria-labelledby="signature-collections" className="bg-surface-alt py-14 md:py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <SectionHeading id="signature-collections" title={heading} align="center" />
        <ul className="grid gap-10 md:grid-cols-3 md:gap-8">
          {collections.map((collection) => (
            <li key={collection.id}>
              <Link href={`/collections/${collection.handle}`} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden">
                  {collection.image ? (
                    <Image
                      src={collection.image.url}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="object-cover transition-transform duration-(--duration-slow) ease-brand group-hover:scale-[1.03] motion-reduce:transition-none"
                    />
                  ) : null}
                </div>
                <h3 className="mt-5 font-serif text-2xl text-brand md:text-3xl">
                  {collection.title}
                </h3>
                <p className="mt-2 text-sm text-ink-muted">{collection.description}</p>
                <p className="mt-4 text-xs tracking-[0.18em] text-ink uppercase underline underline-offset-4">
                  Explore
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
