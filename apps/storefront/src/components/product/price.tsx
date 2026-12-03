import { formatMoney, isOnSale, type Money } from "@darshni/commerce";

export function Price({ price, compareAt }: { price: Money; compareAt: Money | null }) {
  if (!isOnSale(price, compareAt) || !compareAt) {
    return <p className="text-sm text-ink">{formatMoney(price)}</p>;
  }
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
      <span className="sr-only">Sale price</span>
      <span className="text-brand">{formatMoney(price)}</span>
      <span className="sr-only">Original price</span>
      <s className="text-ink-muted">{formatMoney(compareAt)}</s>
    </p>
  );
}
