"use client";

import { ChevronDown } from "lucide-react";
import { useActionState } from "react";
import { cancelOrder, type CancelFormState } from "@/lib/order-actions";

/**
 * "Cancel order" for an unshipped order (ADR-0015). A <details> keeps the confirmation step
 * working without JavaScript; the reason is required so a stray tap can't cancel.
 */
export function CancelOrder({
  orderId,
  reasons,
}: {
  /** Numeric part of the order id. */
  orderId: string;
  reasons: Array<{ value: string; label: string }>;
}) {
  const [state, action, pending] = useActionState<CancelFormState | null, FormData>(
    cancelOrder,
    null,
  );
  return (
    <details className="group border border-line p-4" open={state ? true : undefined}>
      <summary className="flex cursor-pointer list-none items-center justify-between text-xs tracking-[0.18em] text-ink uppercase [&::-webkit-details-marker]:hidden">
        Cancel order
        <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180" />
      </summary>
      <form action={action} className="mt-4 space-y-4">
        <input type="hidden" name="id" value={orderId} />
        <fieldset>
          <legend className="text-sm text-ink">Why are you cancelling?</legend>
          <div className="mt-3 space-y-2">
            {reasons.map((r) => (
              <label key={r.value} className="flex items-center gap-3 text-sm text-ink">
                <input
                  type="radio"
                  name="reason"
                  value={r.value}
                  required
                  className="size-4 accent-brand"
                />
                {r.label}
              </label>
            ))}
          </div>
        </fieldset>
        <p className="text-xs text-ink-muted">
          If you paid online, the full amount goes back to your original payment method (card, UPI
          or net banking); your bank may take a few working days to show it. For cash on delivery,
          no payment was taken. You&apos;ll get a confirmation email.
        </p>
        {state?.error ? (
          <p role="alert" className="text-sm text-brand">
            {state.error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={pending}
          className="h-11 w-full bg-brand px-6 text-xs tracking-[0.2em] text-brand-contrast uppercase disabled:opacity-60"
        >
          {pending ? "Cancelling…" : "Yes, cancel this order"}
        </button>
      </form>
    </details>
  );
}
