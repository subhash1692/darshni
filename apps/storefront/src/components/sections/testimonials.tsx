import type { HomepageSection } from "@darshni/commerce";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/ui/section-heading";

type Props = Extract<HomepageSection, { type: "testimonials" }>;

/** Shows verified testimonials only. Without any, an explicit placeholder — never invented reviews. */
export function Testimonials({ heading, items }: Props) {
  return (
    <section aria-labelledby="testimonials" className="border-y border-line py-14 md:py-20">
      <div className="mx-auto max-w-4xl px-4 md:px-6">
        <SectionHeading id="testimonials" title={heading} align="center" />
        {items.length === 0 ? (
          <div className="text-center">
            <Badge tone="muted">Placeholder</Badge>
            <p className="mt-4 text-sm text-ink-muted">
              Verified customer reviews will appear here after launch.
            </p>
          </div>
        ) : (
          <ul className="grid gap-10 md:grid-cols-3">
            {items.map((t) => (
              <li key={t.quote}>
                <figure>
                  <blockquote className="font-serif text-xl leading-snug text-ink">
                    “{t.quote}”
                  </blockquote>
                  <figcaption className="mt-3 text-xs tracking-[0.15em] text-ink-muted uppercase">
                    {t.author} · Verified buyer
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
