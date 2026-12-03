import type { HomepageSection } from "@darshni/commerce";
import { NewsletterForm } from "./newsletter-form";

type Props = Extract<HomepageSection, { type: "newsletter" }>;

export function Newsletter({ heading, body }: Props) {
  return (
    <section aria-labelledby="newsletter" className="bg-brand text-brand-contrast">
      <div className="mx-auto max-w-xl px-6 py-16 text-center md:py-20">
        <h2 id="newsletter" className="font-serif text-4xl">
          {heading}
        </h2>
        <p className="mt-3 text-sm text-brand-contrast">{body}</p>
        <NewsletterForm />
      </div>
    </section>
  );
}
