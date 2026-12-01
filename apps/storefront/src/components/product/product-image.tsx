"use client";

import type { Image as ImageData } from "@darshni/commerce";
import { ImageOff } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";

/** next/image with a graceful fallback when the image fails to load. Fills its positioned parent. */
export function ProductImage({
  image,
  sizes,
  className,
  preload = false,
}: {
  image: ImageData | undefined;
  sizes: string;
  className?: string | undefined;
  preload?: boolean;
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
      alt={image.altText}
      fill
      sizes={sizes}
      preload={preload}
      onError={() => setFailed(true)}
      className={cn("object-cover", className)}
    />
  );
}
