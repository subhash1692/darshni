import type { Homepage, Image, Product } from "../types.ts";

/** Collection the launch homepage features (a Shopify smart collection: tag `new-arrival`). */
export const LAUNCH_COLLECTION = "new-arrivals";

/**
 * The launch homepage, built only from real store data: the hero shows photos of the newest
 * products and the rail lists them. Sections that would need content we don't have yet
 * (categories, occasions, editorial, testimonials, Instagram feed, newsletter) are left out
 * rather than filled with samples. Returns null when there is nothing real to show.
 */
export function buildLaunchHomepage(products: Product[]): Homepage | null {
  const photos: Image[] = products
    .map((p) => p.images[0])
    .filter((image): image is Image => Boolean(image));
  const [first] = photos;
  if (!first) return null;

  return {
    isSample: false,
    announcements: [],
    sections: [
      {
        type: "hero",
        eyebrow: "New arrivals",
        heading: "Ready to wear.",
        body: "Three-piece suit sets with dupatta, stitched and ready to wear.",
        primaryCta: { label: "Shop new arrivals", href: `/collections/${LAUNCH_COLLECTION}` },
        secondaryCta: { label: "Shop all", href: "/collections/all" },
        image: first,
        gallery: photos.length >= 3 ? photos.slice(0, 3) : [],
      },
      {
        type: "productRail",
        id: "new-arrivals",
        heading: "New arrivals",
        collectionHandle: LAUNCH_COLLECTION,
        viewAll: { label: "View all new arrivals", href: `/collections/${LAUNCH_COLLECTION}` },
      },
    ],
  };
}
