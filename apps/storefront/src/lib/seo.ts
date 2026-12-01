import type { Metadata } from "next";
import { env } from "./env";

/**
 * Robots directive for a page. Outside production nothing is indexed (and links aren't followed).
 * In production, refined pages (filters, sort, pagination) are noindex but followed.
 */
export function robots(indexable: boolean): Metadata["robots"] {
  if (!env.allowIndexing) return { index: false, follow: false };
  return { index: indexable, follow: true };
}

export function absoluteUrl(path: string): string {
  return `${env.siteUrl}${path}`;
}
