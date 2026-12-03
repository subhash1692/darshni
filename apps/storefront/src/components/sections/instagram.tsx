import type { HomepageSection } from "@darshni/commerce";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/ui/section-heading";

type Props = Extract<HomepageSection, { type: "instagram" }>;

export function Instagram({ heading, handle, profileUrl }: Props) {
  return (
    <section
      aria-labelledby="instagram"
      className="mx-auto max-w-7xl px-4 py-14 text-center md:px-6 md:py-20"
    >
      <SectionHeading id="instagram" title={heading} align="center" />
      <a
        href={profileUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="font-serif text-2xl text-brand underline-offset-4 hover:underline"
      >
        {handle}
        <span className="sr-only"> on Instagram (opens in a new tab)</span>
      </a>
      <div className="mt-6">
        <Badge tone="muted">Placeholder</Badge>
        <p className="mt-3 text-sm text-ink-muted">
          The Instagram feed will be connected in a later phase.
        </p>
      </div>
    </section>
  );
}
