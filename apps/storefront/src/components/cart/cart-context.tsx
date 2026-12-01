"use client";

import type { CartNotice } from "@darshni/commerce";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from "react";
import { applyDiscount, removeDiscount, removeLine, updateLine } from "@/lib/cart-actions";
import type { CartState, ClientCart } from "@/lib/cart-server";

interface CartContextValue {
  cart: ClientCart | null;
  notices: CartNotice[];
  pending: boolean;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  /** Apply a state returned by a server action. */
  apply: (state: CartState) => void;
  setQuantity: (lineId: string, quantity: number) => void;
  remove: (lineId: string) => void;
  addDiscount: (code: string) => void;
  dropDiscount: (code: string) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<ClientCart | null>(null);
  const [notices, setNotices] = useState<CartNotice[]>([]);
  const [isOpen, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  // Load the bag after hydration so pages stay static (ADR-0010).
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/cart", { signal: controller.signal, cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<{ cart: ClientCart | null }>) : { cart: null }))
      .then((data) => setCart(data.cart))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const apply = useCallback((state: CartState) => {
    if (!state.keepCart) setCart(state.cart);
    setNotices(state.notices);
  }, []);

  const open = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);

  const run = useCallback(
    (action: () => Promise<CartState>) => startTransition(async () => apply(await action())),
    [apply],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      notices,
      pending,
      isOpen,
      open,
      close,
      apply,
      setQuantity: (lineId, quantity) => run(() => updateLine(lineId, quantity)),
      remove: (lineId) => run(() => removeLine(lineId)),
      addDiscount: (code) => run(() => applyDiscount(code)),
      dropDiscount: (code) => run(() => removeDiscount(code)),
    }),
    [cart, notices, pending, isOpen, open, close, apply, run],
  );

  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}

/** Pushes server-rendered cart state (cart page) into the context, keeping the header in sync. */
export function CartSync({ state }: { state: CartState }) {
  const { apply } = useCart();
  useEffect(() => apply(state), [apply, state]);
  return null;
}
