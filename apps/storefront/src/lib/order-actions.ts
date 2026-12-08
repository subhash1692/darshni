"use server";

import { isCancellable, ShopifyError } from "@darshni/commerce/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { handleAccountError, orderGid, requireAccount } from "./auth/account";
import { CANCEL_REASONS, orderCanceller } from "./order-cancel";

/** Customer self-cancellation (ADR-0015). Origin-checked by Next.js; ownership proven twice. */

export interface CancelFormState {
  error: string;
}

const schema = z.object({
  id: z.string().regex(/^\d{1,20}$/),
  reason: z.enum(Object.keys(CANCEL_REASONS) as [keyof typeof CANCEL_REASONS]),
});

const ALREADY = "This order is already cancelled.";
const SHIPPED =
  "This order has already been handed to our courier, so it can't be cancelled here. Please contact us instead.";

const TRY_AGAIN =
  "Something went wrong and your order was not cancelled. Please try again or contact us.";

export async function cancelOrder(
  _prev: CancelFormState | null,
  form: FormData,
): Promise<CancelFormState> {
  const parsed = schema.safeParse({ id: form.get("id"), reason: form.get("reason") });
  if (!parsed.success) return { error: "Please choose a reason for cancelling." };
  const { id, reason } = parsed.data;
  const path = `/account/orders/${id}`;

  const canceller = orderCanceller();
  if (!canceller)
    return { error: "Online cancellation isn't available right now. Please contact us." };

  // 1. The customer's own session: Shopify only returns their own orders and profile.
  const api = await requireAccount(path);
  let order, customer;
  try {
    [order, customer] = await Promise.all([api.getOrder(orderGid(id)), api.getCustomer()]);
  } catch (error) {
    if (error instanceof ShopifyError && error.status === 401) handleAccountError(error, path);
    console.error("[order-cancel] reading the order failed", errorText(error));
    return { error: TRY_AGAIN };
  }
  if (!order) return { error: "We couldn't find this order." };
  if (order.cancelledAt) return { error: ALREADY };
  if (!isCancellable(order)) return { error: SHIPPED };

  // 2. The Admin side re-checks ownership and shipping state, then cancels.
  let outcome;
  try {
    outcome = await canceller.cancel({
      orderId: order.id,
      customerId: customer.id,
      staffNote: `Cancelled by the customer on the website. Reason: ${CANCEL_REASONS[reason]}`,
    });
  } catch (error) {
    console.error("[order-cancel] failed", errorText(error));
    return { error: TRY_AGAIN };
  }
  if (!outcome.ok) {
    switch (outcome.reason) {
      case "already-cancelled":
        return { error: ALREADY };
      case "shipped":
        return { error: SHIPPED };
      case "unconfirmed":
        console.error("[order-cancel] no answer from Shopify", outcome.message);
        return {
          error:
            "We couldn't confirm the cancellation. Please refresh this page in a minute, or contact us.",
        };
      case "failed":
        console.error("[order-cancel] rejected by Shopify", outcome.message);
        return { error: "We couldn't cancel this order. Please contact us and we'll help." };
      default:
        return { error: "We couldn't find this order." };
    }
  }

  revalidatePath(path);
  revalidatePath("/account");
  redirect(`${path}?cancelled=1`);
}

const errorText = (error: unknown) => (error instanceof Error ? error.message : String(error));
