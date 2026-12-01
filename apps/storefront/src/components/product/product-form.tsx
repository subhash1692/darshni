"use client";

import type { Product, ProductVariant } from "@darshni/commerce";
import { Minus, Plus } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { Price } from "./price";
import { SizeGuide } from "./size-guide";
import { WishlistButton } from "./wishlist-button";

const MAX_QTY = 10;

function findVariant(
  product: Product,
  selected: Record<string, string>,
): ProductVariant | undefined {
  return product.variants.find((v) => v.selectedOptions.every((o) => selected[o.name] === o.value));
}

function initialSelection(product: Product): Record<string, string> {
  const variant = product.variants.find((v) => v.availableForSale) ?? product.variants[0];
  return Object.fromEntries((variant?.selectedOptions ?? []).map((o) => [o.name, o.value]));
}

/**
 * Variant selection and purchase controls. Price and availability always come from the
 * selected variant. Cart and checkout arrive in Phase 3, so purchase buttons are disabled.
 */
export function ProductForm({
  product,
  whatsappNumber,
}: {
  product: Product;
  whatsappNumber: string | null;
}) {
  const [selected, setSelected] = useState(() => initialSelection(product));
  const [quantity, setQuantity] = useState(1);
  const [ctaVisible, setCtaVisible] = useState(true);
  const ctaRef = useRef<HTMLDivElement>(null);
  const qtyId = useId();
  const variant = findVariant(product, selected);
  const available = variant?.availableForSale ?? false;

  // Restore ?variant= from a shared link, once.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("variant");
    const fromUrl = product.variants.find((v) => v.id === id);
    if (!fromUrl) return;
    const selection = Object.fromEntries(fromUrl.selectedOptions.map((o) => [o.name, o.value]));
    // Reading the URL after hydration keeps the page statically rendered; this runs once.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelected(selection);
  }, [product]);

  // Keep the URL shareable without adding history entries.
  useEffect(() => {
    if (!variant) return;
    const url = new URL(window.location.href);
    url.searchParams.set("variant", variant.id);
    window.history.replaceState(window.history.state, "", url);
  }, [variant]);

  // Show the sticky bar on mobile only when the main buttons are off-screen.
  useEffect(() => {
    const el = ctaRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) =>
      setCtaVisible(entry?.isIntersecting ?? true),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const whatsappHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hi DARSHNI, I have a question about "${product.title}"${variant ? ` (${variant.title})` : ""}.`)}`
    : null;

  return (
    <div>
      <div className="mt-4" aria-live="polite">
        {variant ? <Price price={variant.price} compareAt={variant.compareAtPrice} /> : null}
        <p className={cn("mt-1 text-xs", available ? "text-emerald" : "text-brand")}>
          {variant
            ? available
              ? "In stock"
              : "Sold out in this size"
            : "Choose an available option"}
        </p>
      </div>

      {product.options.map((option) => {
        const single = option.values.length === 1;
        return (
          <fieldset key={option.name} className="relative mt-6">
            <legend className="text-xs tracking-[0.15em] text-ink uppercase">
              {option.name}
              {single ? (
                <>
                  :
                  <span className="ml-2 tracking-normal text-ink-muted normal-case">
                    {option.values[0]}
                  </span>
                </>
              ) : null}
            </legend>
            {option.name === "Size" && !single ? (
              <div className="absolute top-0 right-0">
                <SizeGuide />
              </div>
            ) : null}
            {single ? null : (
              <div className="mt-3 flex flex-wrap gap-2">
                {option.values.map((value) => {
                  const candidate = findVariant(product, { ...selected, [option.name]: value });
                  const soldOut = !candidate?.availableForSale;
                  const checked = selected[option.name] === value;
                  return (
                    <label key={value} className="relative">
                      <input
                        type="radio"
                        name={option.name}
                        value={value}
                        checked={checked}
                        onChange={() => setSelected((s) => ({ ...s, [option.name]: value }))}
                        className="peer sr-only"
                      />
                      <span
                        className={cn(
                          "inline-flex h-11 min-w-12 cursor-pointer items-center justify-center border px-3 text-sm peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand",
                          checked
                            ? "border-ink bg-ink text-ivory"
                            : "border-line text-ink hover:border-ink",
                          soldOut && !checked && "text-ink-muted line-through",
                        )}
                      >
                        {value}
                        {soldOut ? <span className="sr-only">, sold out</span> : null}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </fieldset>
        );
      })}

      <div className="mt-6">
        <label htmlFor={qtyId} className="block text-xs tracking-[0.15em] text-ink uppercase">
          Quantity
        </label>
        <div className="mt-3 flex w-fit items-center border border-line">
          <button
            type="button"
            aria-label="Decrease quantity"
            disabled={quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="inline-flex size-11 items-center justify-center disabled:text-ink-muted"
          >
            <Minus aria-hidden className="size-4" />
          </button>
          <input
            id={qtyId}
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_QTY}
            value={quantity}
            onChange={(e) =>
              setQuantity(Math.min(MAX_QTY, Math.max(1, Number(e.target.value) || 1)))
            }
            className="h-11 w-12 [appearance:textfield] border-x border-line bg-transparent text-center text-sm [&::-webkit-inner-spin-button]:appearance-none"
          />
          <button
            type="button"
            aria-label="Increase quantity"
            disabled={quantity >= MAX_QTY}
            onClick={() => setQuantity((q) => Math.min(MAX_QTY, q + 1))}
            className="inline-flex size-11 items-center justify-center disabled:text-ink-muted"
          >
            <Plus aria-hidden className="size-4" />
          </button>
        </div>
      </div>

      <div ref={ctaRef} className="mt-8 grid gap-3">
        <button
          type="button"
          disabled
          aria-describedby="purchase-note"
          className="h-12 bg-brand text-xs font-medium tracking-[0.2em] text-brand-contrast uppercase disabled:cursor-not-allowed disabled:opacity-60"
        >
          Add to bag
        </button>
        <button
          type="button"
          disabled
          aria-describedby="purchase-note"
          className="h-12 border border-brand text-xs font-medium tracking-[0.2em] text-brand uppercase disabled:cursor-not-allowed disabled:opacity-60"
        >
          Buy now
        </button>
        <p id="purchase-note" className="text-xs text-ink-muted">
          Development preview — the bag and checkout open in the next phase.
        </p>
        <WishlistButton handle={product.handle} title={product.title} variant="full" />
        {whatsappHref ? (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="text-center text-xs text-ink underline underline-offset-4"
          >
            Questions? Chat with us on WhatsApp
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : null}
      </div>

      {/* Mobile sticky purchase bar */}
      <div
        aria-hidden={ctaVisible}
        inert={ctaVisible}
        className={cn(
          "fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-line bg-surface px-4 py-3 transition-transform duration-(--duration-base) lg:hidden",
          ctaVisible ? "translate-y-full" : "translate-y-0",
        )}
      >
        <div className="min-w-0">
          <p className="truncate text-xs text-ink">{product.title}</p>
          {variant ? <Price price={variant.price} compareAt={variant.compareAtPrice} /> : null}
        </div>
        <button
          type="button"
          disabled
          className="h-11 shrink-0 bg-brand px-5 text-xs font-medium tracking-[0.2em] text-brand-contrast uppercase disabled:opacity-60"
        >
          Add to bag
        </button>
      </div>
    </div>
  );
}
