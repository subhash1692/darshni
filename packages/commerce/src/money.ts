import type { Money } from "./types.ts";

const formatters = new Map<string, Intl.NumberFormat>();

/** Formats money for display using Indian digit grouping, e.g. ₹1,23,456. */
export function formatMoney(money: Money, locale = "en-IN"): string {
  const value = Number(money.amount);
  if (!Number.isFinite(value)) throw new Error(`Invalid money amount "${money.amount}"`);
  const whole = Number.isInteger(value);
  const key = `${locale}|${money.currencyCode}|${whole}`;
  let fmt = formatters.get(key);
  if (!fmt) {
    fmt = new Intl.NumberFormat(locale, {
      style: "currency",
      currency: money.currencyCode,
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: whole ? 0 : 2,
    });
    formatters.set(key, fmt);
  }
  return fmt.format(value);
}

/** True when compareAt is a genuinely higher price (i.e. the product is on sale). */
export function isOnSale(price: Money, compareAt: Money | null): boolean {
  return compareAt !== null && Number(compareAt.amount) > Number(price.amount);
}
