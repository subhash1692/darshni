import type { MetadataRoute } from "next";
import { env } from "@/lib/env";

/** Collection and product URLs are added in Phase 2 when those pages exist. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${env.siteUrl}/`, changeFrequency: "daily", priority: 1 }];
}
