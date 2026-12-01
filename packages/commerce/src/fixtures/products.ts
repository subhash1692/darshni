import type { Money, Product, ProductVariant } from "../types.ts";
import { sampleImage, type SampleTone } from "./sample-image.ts";

const inr = (amount: number): Money => ({ amount: amount.toFixed(1), currencyCode: "INR" });
const SIZES = ["XS", "S", "M", "L", "XL"] as const;

interface Seed {
  handle: string;
  title: string;
  tone: SampleTone;
  price: number;
  compareAt?: number;
  tags: string[];
  attributes: Record<string, string>;
  soldOutSizes?: string[];
  unsized?: boolean;
}

function build(seed: Seed): Product {
  const sizes = seed.unsized ? ["Free size"] : SIZES;
  const variants: ProductVariant[] = sizes.map((size) => ({
    id: `sample-variant-${seed.handle}-${size.toLowerCase().replace(/\s+/g, "-")}`,
    title: size,
    availableForSale: !(seed.soldOutSizes ?? []).includes(size),
    price: inr(seed.price),
    compareAtPrice: seed.compareAt ? inr(seed.compareAt) : null,
    selectedOptions: [{ name: "Size", value: size }],
  }));
  return {
    id: `sample-product-${seed.handle}`,
    handle: seed.handle,
    title: seed.title,
    description: `Sample product for development. ${seed.title} is placeholder content and not available to buy.`,
    availableForSale: variants.some((v) => v.availableForSale),
    priceRange: { min: inr(seed.price), max: inr(seed.price) },
    compareAtPrice: seed.compareAt ? inr(seed.compareAt) : null,
    images: [sampleImage(seed.title, seed.tone), sampleImage(`${seed.title} — detail`, seed.tone)],
    variants,
    tags: seed.tags,
    attributes: seed.attributes,
    isSample: true,
  };
}

const seeds: Seed[] = [
  {
    handle: "ivory-chikankari-anarkali-set",
    title: "Ivory Chikankari Anarkali Set",
    tone: "ivory",
    price: 6490,
    compareAt: 7990,
    tags: ["new-arrival", "trending", "anarkali", "festive"],
    attributes: { fabric: "Georgette", occasion: "Festive", embroidery: "Chikankari", pieces: "3" },
  },
  {
    handle: "burgundy-velvet-straight-suit",
    title: "Burgundy Velvet Straight Suit",
    tone: "burgundy",
    price: 8990,
    tags: ["bestseller", "party-wear", "salwar-kameez"],
    attributes: { fabric: "Velvet", occasion: "Party", embroidery: "Zari", pieces: "3" },
  },
  {
    handle: "emerald-silk-bridal-lehenga",
    title: "Emerald Silk Bridal Lehenga",
    tone: "emerald",
    price: 24990,
    tags: ["signature", "wedding", "lehenga", "bestseller"],
    attributes: { fabric: "Raw silk", occasion: "Wedding", embroidery: "Zardozi", pieces: "3" },
  },
  {
    handle: "rose-organza-sharara-set",
    title: "Rose Organza Sharara Set",
    tone: "rose",
    price: 7490,
    tags: ["new-arrival", "trending", "festive"],
    attributes: { fabric: "Organza", occasion: "Mehendi", embroidery: "Sequin", pieces: "3" },
  },
  {
    handle: "charcoal-georgette-palazzo-suit",
    title: "Charcoal Georgette Palazzo Suit",
    tone: "charcoal",
    price: 5990,
    tags: ["party-wear", "trending", "salwar-kameez"],
    attributes: {
      fabric: "Georgette",
      occasion: "Cocktail",
      embroidery: "Mirror work",
      pieces: "3",
    },
    soldOutSizes: ["XS", "S"],
  },
  {
    handle: "sage-mul-cotton-kurta-set",
    title: "Sage Mul Cotton Kurta Set",
    tone: "sage",
    price: 2990,
    tags: ["new-arrival", "bestseller", "everyday"],
    attributes: {
      fabric: "Mul cotton",
      occasion: "Everyday",
      embroidery: "Block print",
      pieces: "2",
    },
  },
  {
    handle: "blush-tissue-lehenga",
    title: "Blush Tissue Lehenga",
    tone: "rose",
    price: 18990,
    compareAt: 21990,
    tags: ["signature", "wedding", "lehenga", "trending"],
    attributes: { fabric: "Tissue", occasion: "Sangeet", embroidery: "Gota patti", pieces: "3" },
  },
  {
    handle: "emerald-indo-western-cape-set",
    title: "Emerald Indo-Western Cape Set",
    tone: "emerald",
    price: 6990,
    tags: ["new-arrival", "indo-western", "party-wear"],
    attributes: { fabric: "Crepe", occasion: "Cocktail", embroidery: "Cutdana", pieces: "2" },
  },
  {
    handle: "ivory-unstitched-suit-fabric",
    title: "Ivory Unstitched Suit Fabric",
    tone: "ivory",
    price: 2790,
    tags: ["unstitched", "everyday"],
    attributes: { fabric: "Chanderi", occasion: "Everyday", stitching: "Unstitched", pieces: "3" },
    unsized: true,
  },
  {
    handle: "burgundy-banarasi-anarkali",
    title: "Burgundy Banarasi Anarkali",
    tone: "burgundy",
    price: 11990,
    tags: ["signature", "festive", "anarkali", "bestseller"],
    attributes: {
      fabric: "Banarasi silk",
      occasion: "Festive",
      embroidery: "Woven zari",
      pieces: "3",
    },
  },
  {
    handle: "sage-chanderi-festive-suit",
    title: "Sage Chanderi Festive Suit",
    tone: "sage",
    price: 4490,
    tags: ["festive", "salwar-kameez", "new-arrival"],
    attributes: { fabric: "Chanderi", occasion: "Festive", embroidery: "Resham", pieces: "3" },
  },
  {
    handle: "charcoal-velvet-lehenga",
    title: "Charcoal Velvet Lehenga",
    tone: "charcoal",
    price: 15990,
    tags: ["wedding", "lehenga", "party-wear"],
    attributes: { fabric: "Velvet", occasion: "Reception", embroidery: "Sequin", pieces: "3" },
    soldOutSizes: [...SIZES],
  },
];

export const sampleProducts: Product[] = seeds.map(build);
