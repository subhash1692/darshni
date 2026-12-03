import type { CartNotice } from "@darshni/commerce";
import Image from "next/image";
import Link from "next/link";
import { Price } from "@/components/product/price";
import { Badge } from "@/components/ui/badge";
import type { ClientCart } from "@/lib/cart-server";

type Line = ClientCart["lines"][number];

/** Presentational cart line; quantity/remove controls are passed in (buttons in the drawer, forms on the page). */
export function CartLineItem({
  line,
  notices,
  controls,
}: {
  line: Line;
  notices: CartNotice[];
  controls: React.ReactNode;
}) {
  const { product } = line.merchandise;
  const options = line.merchandise.selectedOptions.filter((o) => o.value !== "Default Title");
  const lineNotices = notices.filter((n) => n.lineId === line.id);
  return (
    <li className="flex gap-4 py-5">
      {/* The title links to the same page; keep the image link out of the tab order and a11y tree. */}
      <Link
        href={`/products/${product.handle}`}
        tabIndex={-1}
        aria-hidden
        className="relative aspect-[4/5] w-20 shrink-0 bg-surface-alt"
      >
        {product.image ? (
          <Image
            src={product.image.url}
            alt={product.image.altText}
            fill
            sizes="80px"
            className="object-cover"
          />
        ) : null}
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {product.isSample ? <Badge tone="sample">Sample</Badge> : null}
            <Link
              href={`/products/${product.handle}`}
              className="mt-1 block text-sm text-ink hover:underline"
            >
              {product.title}
            </Link>
            {options.length > 0 ? (
              <p className="mt-0.5 text-xs text-ink-muted">
                {options.map((o) => `${o.name}: ${o.value}`).join(" · ")}
              </p>
            ) : null}
          </div>
          <div className="text-right">
            <Price price={line.total} compareAt={null} />
            {line.quantity > 1 ? (
              <p className="text-xs text-ink-muted">
                <Price price={line.unitPrice} compareAt={line.compareAtUnitPrice} /> each
              </p>
            ) : null}
          </div>
        </div>
        {!line.merchandise.availableForSale ? (
          <p className="mt-2 text-xs text-brand" role="alert">
            No longer available — please remove it to check out.
          </p>
        ) : null}
        {lineNotices.map((n) => (
          <p key={n.code + n.message} className="mt-2 text-xs text-brand" role="status">
            {n.message}
          </p>
        ))}
        <div className="mt-3">{controls}</div>
      </div>
    </li>
  );
}
