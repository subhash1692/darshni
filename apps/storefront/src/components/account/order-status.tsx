const LABELS: Record<string, string> = {
  PAID: "Paid",
  PENDING: "Payment pending",
  AUTHORIZED: "Payment authorised",
  PARTIALLY_PAID: "Partially paid",
  REFUNDED: "Refunded",
  PARTIALLY_REFUNDED: "Partially refunded",
  VOIDED: "Cancelled",
  FULFILLED: "Shipped",
  UNFULFILLED: "Processing",
  PARTIALLY_FULFILLED: "Partly shipped",
  IN_PROGRESS: "Processing",
  ON_HOLD: "On hold",
  RESTOCKED: "Returned",
  SCHEDULED: "Scheduled",
  PENDING_FULFILLMENT: "Processing",
  OPEN: "Processing",
};

/** Human labels for Shopify order statuses; unknown values are shown tidied, never invented. */
export function statusLabel(value: string | null | undefined): string {
  if (!value) return "—";
  return LABELS[value] ?? value.charAt(0) + value.slice(1).toLowerCase().replace(/_/g, " ");
}
