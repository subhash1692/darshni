import type { Product } from "@darshni/commerce";
import { ChevronDown } from "lucide-react";

const SPEC_LABELS: Record<string, string> = {
  fabric: "Fabric",
  embroidery: "Work",
  occasion: "Occasion",
  pieces: "Number of pieces",
  stitching: "Stitching",
  origin: "Country of origin",
};

function Section({
  title,
  children,
  open = false,
}: {
  title: string;
  children: React.ReactNode;
  open?: boolean;
}) {
  return (
    <details open={open} className="group border-b border-line py-4">
      <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-medium tracking-[0.18em] text-ink uppercase [&::-webkit-details-marker]:hidden">
        <h2>{title}</h2>
        <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180" />
      </summary>
      <div className="mt-4 text-sm leading-relaxed text-ink-muted">{children}</div>
    </details>
  );
}

/**
 * Product information. Delivery and returns are placeholder policy text until real policies
 * are published — no delivery dates are ever invented.
 */
export function ProductDetails({ product }: { product: Product }) {
  const specs = Object.entries(SPEC_LABELS).flatMap(([key, label]) => {
    const value = product.attributes[key];
    return value ? [{ label, value }] : [];
  });
  const sku = product.variants[0]?.sku;

  return (
    <div className="mt-10 border-t border-line">
      <Section title="Description" open>
        <p>{product.description}</p>
      </Section>
      {specs.length > 0 ? (
        <Section title="Specifications">
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
            {specs.map((s) => (
              <div key={s.label} className="contents">
                <dt className="text-ink">{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
            {sku ? (
              <div className="contents">
                <dt className="text-ink">SKU</dt>
                <dd>{sku.replace(/-[^-]+$/, "")}</dd>
              </div>
            ) : null}
          </dl>
        </Section>
      ) : null}
      {product.attributes.care ? (
        <Section title="Fabric & care">
          <p>{product.attributes.care}</p>
        </Section>
      ) : null}
      <Section title="Delivery">
        <p>Shipping charges and delivery timelines for your PIN code are shown at checkout.</p>
        <p className="mt-2 text-xs">
          Placeholder policy text — final delivery terms will be published before launch.
        </p>
      </Section>
      <Section title="Returns & exchanges">
        <p>Return and exchange eligibility is confirmed for each product before you buy.</p>
        <p className="mt-2 text-xs">
          Placeholder policy text — final returns policy will be published before launch.
        </p>
      </Section>
    </div>
  );
}
