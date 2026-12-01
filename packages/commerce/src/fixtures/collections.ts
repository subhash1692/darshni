import type { Collection } from "../types.ts";
import { sampleImage, type SampleTone } from "./sample-image.ts";

interface CollectionSeed {
  handle: string;
  title: string;
  description: string;
  tone: SampleTone;
  /** Products are included by tag — mirrors Shopify automated collections. */
  tag: string;
}

export const collectionSeeds: CollectionSeed[] = [
  {
    handle: "new-arrivals",
    title: "New Arrivals",
    description: "Just in.",
    tone: "ivory",
    tag: "new-arrival",
  },
  {
    handle: "trending",
    title: "Trending Now",
    description: "What everyone is wearing.",
    tone: "rose",
    tag: "trending",
  },
  {
    handle: "bestsellers",
    title: "Bestsellers",
    description: "Loved and reordered.",
    tone: "burgundy",
    tag: "bestseller",
  },
  {
    handle: "the-wedding-edit",
    title: "The Wedding Edit",
    description: "Bridal and wedding-guest pieces in rich, heirloom textiles.",
    tone: "emerald",
    tag: "wedding",
  },
  {
    handle: "festive-heritage",
    title: "Festive Heritage",
    description: "Banarasi, chanderi and zari for the festive season.",
    tone: "burgundy",
    tag: "festive",
  },
  {
    handle: "after-dark",
    title: "After Dark",
    description: "Velvet, sequins and statement silhouettes for the evening.",
    tone: "charcoal",
    tag: "party-wear",
  },
  { handle: "lehengas", title: "Lehengas", description: "", tone: "emerald", tag: "lehenga" },
  {
    handle: "anarkali-suits",
    title: "Anarkali Suits",
    description: "",
    tone: "ivory",
    tag: "anarkali",
  },
  {
    handle: "salwar-kameez",
    title: "Salwar Kameez",
    description: "",
    tone: "sage",
    tag: "salwar-kameez",
  },
  {
    handle: "indo-western",
    title: "Indo-Western",
    description: "",
    tone: "charcoal",
    tag: "indo-western",
  },
  {
    handle: "party-wear",
    title: "Party Wear",
    description: "",
    tone: "burgundy",
    tag: "party-wear",
  },
  { handle: "unstitched", title: "Unstitched", description: "", tone: "ivory", tag: "unstitched" },
];

export const sampleCollections: Collection[] = collectionSeeds.map((c) => ({
  id: `sample-collection-${c.handle}`,
  handle: c.handle,
  title: c.title,
  description: c.description,
  image: sampleImage(c.title, c.tone),
  isSample: true,
}));
