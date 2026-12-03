"use client";

import type { Image as ImageData } from "@darshni/commerce";
import { ImageOff } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";

/**
 * next/image with a graceful fallback when the image fails to load. Fills its positioned parent.
 * `priority`: "lcp" for the one image likely to be the Largest Contentful Paint (loads at once,
 * fetched first); "eager" for other above-the-fold images. Next 16 recommends these over
 * `preload` when several images could be the LCP depending on the viewport.
 */
export function ProductImage({
  image,
  sizes,
  className,
  priority,
  decorative = false,
}: {
  image: ImageData | undefined;
  sizes: string;
  className?: string | undefined;
  priority?: "lcp" | "eager" | undefined;
  /** Empty alt when the same text is already next to the image (e.g. a card's title). */
  decorative?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (!image || failed) {
    return (
      <div
        role="img"
        aria-label={image ? `${image.altText} (image unavailable)` : "Image unavailable"}
        className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-surface-alt text-ink-muted"
      >
        <ImageOff aria-hidden className="size-6" strokeWidth={1.25} />
        <span className="text-xs">Image unavailable</span>
      </div>
    );
  }

  return (
    <Image
      src={image.url}
      alt={decorative ? "" : image.altText}
      fill
      sizes={sizes}
      {...(priority ? { loading: "eager" as const } : {})}
      {...(priority === "lcp" ? { fetchPriority: "high" as const } : {})}
      onError={() => setFailed(true)}
      className={cn("object-cover", className)}
    />
  );
}
