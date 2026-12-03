"use client";

import type { Image as ImageData } from "@darshni/commerce";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { ProductImage } from "./product-image";

/**
 * Mobile: swipeable carousel with a position indicator. Desktop: stacked images.
 * Any image opens a full-screen viewer with zoom (tap or button) and pan (scroll).
 */
export function ProductGallery({ images, title }: { images: ImageData[]; title: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const current = images[index];

  function open(i: number) {
    setIndex(i);
    setZoomed(false);
    dialogRef.current?.showModal();
  }

  function step(delta: number) {
    setIndex((i) => (i + delta + images.length) % images.length);
    setZoomed(false);
  }

  if (images.length === 0) {
    return (
      <div className="relative aspect-[4/5]">
        <ProductImage image={undefined} sizes="100vw" />
      </div>
    );
  }

  return (
    <div>
      <ul
        className="flex snap-x snap-mandatory overflow-x-auto lg:grid lg:grid-cols-1 lg:gap-3 lg:overflow-visible"
        onScroll={(e) => {
          const el = e.currentTarget;
          setVisible(Math.round(el.scrollLeft / Math.max(el.clientWidth, 1)));
        }}
      >
        {images.map((image, i) => (
          <li key={image.url} className="relative w-full shrink-0 snap-center">
            <button
              type="button"
              onClick={() => open(i)}
              className="relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden bg-surface-alt"
              aria-label={`Zoom image ${i + 1} of ${images.length}`}
            >
              <ProductImage
                image={image}
                sizes="(min-width: 1024px) 55vw, 100vw"
                priority={i === 0 ? "lcp" : undefined}
              />
            </button>
          </li>
        ))}
      </ul>
      {images.length > 1 ? (
        <p className="mt-3 text-center text-xs text-ink-muted lg:hidden" aria-hidden>
          {visible + 1} / {images.length}
        </p>
      ) : null}

      <dialog
        ref={dialogRef}
        aria-label={`${title} — image viewer`}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-surface p-0 backdrop:bg-charcoal/60"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-line px-2">
            <p className="px-2 text-xs text-ink-muted" aria-live="polite">
              Image {index + 1} of {images.length}
            </p>
            <div className="flex">
              <button
                type="button"
                className="inline-flex size-11 items-center justify-center"
                aria-label={zoomed ? "Zoom out" : "Zoom in"}
                aria-pressed={zoomed}
                onClick={() => setZoomed((z) => !z)}
              >
                {zoomed ? (
                  <ZoomOut aria-hidden className="size-5" />
                ) : (
                  <ZoomIn aria-hidden className="size-5" />
                )}
              </button>
              <button
                type="button"
                className="inline-flex size-11 items-center justify-center"
                aria-label="Close image viewer"
                onClick={() => dialogRef.current?.close()}
              >
                <X aria-hidden className="size-5" />
              </button>
            </div>
          </div>
          <div className={cn("relative flex-1", zoomed ? "overflow-auto" : "overflow-hidden")}>
            {current ? (
              <button
                type="button"
                tabIndex={-1}
                aria-hidden
                onClick={() => setZoomed((z) => !z)}
                className={cn(
                  "relative block",
                  zoomed ? "h-[200%] w-[200%] cursor-zoom-out" : "h-full w-full cursor-zoom-in",
                )}
              >
                <Image src={current.url} alt="" fill sizes="200vw" className="object-contain" />
              </button>
            ) : null}
            <span className="sr-only">{current?.altText}</span>
          </div>
          {images.length > 1 ? (
            <div className="flex justify-center gap-2 border-t border-line py-2">
              <button
                type="button"
                className="inline-flex size-11 items-center justify-center"
                aria-label="Previous image"
                onClick={() => step(-1)}
              >
                <ChevronLeft aria-hidden className="size-5" />
              </button>
              <button
                type="button"
                className="inline-flex size-11 items-center justify-center"
                aria-label="Next image"
                onClick={() => step(1)}
              >
                <ChevronRight aria-hidden className="size-5" />
              </button>
            </div>
          ) : null}
        </div>
      </dialog>
    </div>
  );
}
