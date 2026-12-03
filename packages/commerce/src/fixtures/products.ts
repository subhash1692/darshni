import type { Money, Product, ProductVariant } from "../types.ts";
import { sampleImage, type SampleTone } from "./sample-image.ts";

const inr = (amount: number): Money => ({ amount: amount.toFixed(1), currencyCode: "INR" });
export const SIZES = ["XS", "S", "M", "L", "XL"] as const;

interface Seed {
  handle: string;
  title: string;
  tone: SampleTone;
  colour: string;
  price: number;
  compareAt?: number;
  tags: string[];
  attributes: Record<string, string>;
  soldOutSizes?: string[];
  unsized?: boolean;
}

/** All DARSHNI pieces are ready-to-wear; "Free size" covers relaxed fits such as kaftans. */
const DELICATE = ["Silk", "Velvet", "Tissue", "Organza", "Banarasi", "Raw silk"];

function build(seed: Seed, index: number): Product {
  const sizes = seed.unsized ? ["Free size"] : [...SIZES];
  const variants: ProductVariant[] = sizes.map((size) => {
    const slug = size.toLowerCase().replace(/\s+/g, "-");
    return {
      id: `sample-variant-${seed.handle}-${slug}`,
      title: `${size} / ${seed.colour}`,
      sku: `SAMPLE-${String(index + 1).padStart(3, "0")}-${slug.toUpperCase()}`,
      availableForSale: !(seed.soldOutSizes ?? []).includes(size),
      price: inr(seed.price),
      compareAtPrice: seed.compareAt ? inr(seed.compareAt) : null,
      selectedOptions: [
        { name: "Size", value: size },
        { name: "Colour", value: seed.colour },
      ],
    };
  });
  const delicate = DELICATE.some((f) => seed.attributes.fabric?.includes(f));
  return {
    id: `sample-product-${seed.handle}`,
    handle: seed.handle,
    title: seed.title,
    description: `Sample product for development. ${seed.title} is placeholder content and not available to buy. Real descriptions come from Shopify.`,
    availableForSale: variants.some((v) => v.availableForSale),
    priceRange: { min: inr(seed.price), max: inr(seed.price) },
    compareAtPrice: seed.compareAt ? inr(seed.compareAt) : null,
    images: [sampleImage(seed.title, seed.tone), sampleImage(`${seed.title} — detail`, seed.tone)],
    options: [
      { name: "Size", values: sizes },
      { name: "Colour", values: [seed.colour] },
    ],
    variants,
    tags: seed.tags,
    // Newer products have later dates: new arrivals first in "newest" sort.
    createdAt: new Date(
      Date.UTC(2026, 10, 1) + (seed.tags.includes("new-arrival") ? 20 : 0) * 864e5 - index * 864e5,
    ).toISOString(),
    attributes: {
      ...seed.attributes,
      care: delicate ? "Dry clean only" : "Gentle hand wash in cold water. Dry in shade.",
      origin: "India",
    },
    isSample: true,
  };
}

const seeds: Seed[] = [
  {
    handle: "ivory-chikankari-anarkali-set",
    title: "Ivory Chikankari Anarkali Set",
    tone: "ivory",
    colour: "Ivory",
    price: 6490,
    compareAt: 7990,
    tags: ["new-arrival", "trending", "anarkali", "festive"],
    attributes: { fabric: "Georgette", occasion: "Festive", embroidery: "Chikankari", pieces: "3" },
  },
  {
    handle: "burgundy-velvet-straight-suit",
    title: "Burgundy Velvet Straight Suit",
    tone: "burgundy",
    colour: "Burgundy",
    price: 8990,
    tags: ["bestseller", "party-wear", "salwar-kameez"],
    attributes: { fabric: "Velvet", occasion: "Party", embroidery: "Zari", pieces: "3" },
  },
  {
    handle: "emerald-silk-bridal-lehenga",
    title: "Emerald Silk Bridal Lehenga",
    tone: "emerald",
    colour: "Emerald",
    price: 24990,
    tags: ["signature", "wedding", "lehenga", "bestseller"],
    attributes: { fabric: "Raw silk", occasion: "Wedding", embroidery: "Zardozi", pieces: "3" },
  },
  {
    handle: "rose-organza-sharara-set",
    title: "Rose Organza Sharara Set",
    tone: "rose",
    colour: "Rose",
    price: 7490,
    tags: ["new-arrival", "trending", "festive"],
    attributes: { fabric: "Organza", occasion: "Festive", embroidery: "Sequin", pieces: "3" },
  },
  {
    handle: "charcoal-georgette-palazzo-suit",
    title: "Charcoal Georgette Palazzo Suit",
    tone: "charcoal",
    colour: "Charcoal",
    price: 5990,
    tags: ["party-wear", "trending", "salwar-kameez"],
    attributes: { fabric: "Georgette", occasion: "Party", embroidery: "Mirror work", pieces: "3" },
    soldOutSizes: ["XS", "S"],
  },
  {
    handle: "sage-mul-cotton-kurta-set",
    title: "Sage Mul Cotton Kurta Set",
    tone: "sage",
    colour: "Sage",
    price: 2990,
    tags: ["new-arrival", "bestseller", "everyday", "salwar-kameez"],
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
    colour: "Rose",
    price: 18990,
    compareAt: 21990,
    tags: ["signature", "wedding", "lehenga", "trending"],
    attributes: { fabric: "Tissue", occasion: "Wedding", embroidery: "Gota patti", pieces: "3" },
  },
  {
    handle: "emerald-indo-western-cape-set",
    title: "Emerald Indo-Western Cape Set",
    tone: "emerald",
    colour: "Emerald",
    price: 6990,
    tags: ["new-arrival", "indo-western", "party-wear"],
    attributes: { fabric: "Crepe", occasion: "Party", embroidery: "Cutdana", pieces: "2" },
  },
  {
    handle: "ivory-chanderi-kaftan-set",
    title: "Ivory Chanderi Kaftan Set",
    tone: "ivory",
    colour: "Ivory",
    price: 2790,
    tags: ["kurta-sets", "everyday"],
    attributes: {
      fabric: "Chanderi",
      occasion: "Everyday",
      embroidery: "Thread work",
      pieces: "2",
    },
    unsized: true,
  },
  {
    handle: "burgundy-banarasi-anarkali",
    title: "Burgundy Banarasi Anarkali",
    tone: "burgundy",
    colour: "Burgundy",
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
    colour: "Sage",
    price: 4490,
    tags: ["festive", "salwar-kameez", "new-arrival"],
    attributes: { fabric: "Chanderi", occasion: "Festive", embroidery: "Resham", pieces: "3" },
  },
  {
    handle: "charcoal-velvet-lehenga",
    title: "Charcoal Velvet Lehenga",
    tone: "charcoal",
    colour: "Charcoal",
    price: 15990,
    tags: ["wedding", "lehenga", "party-wear"],
    attributes: { fabric: "Velvet", occasion: "Wedding", embroidery: "Sequin", pieces: "3" },
    soldOutSizes: [...SIZES],
  },
  {
    handle: "ivory-organza-anarkali",
    title: "Ivory Organza Anarkali",
    tone: "ivory",
    colour: "Ivory",
    price: 9490,
    tags: ["anarkali", "wedding", "festive"],
    attributes: { fabric: "Organza", occasion: "Wedding", embroidery: "Pearl work", pieces: "3" },
    soldOutSizes: ["XL"],
  },
  {
    handle: "rose-cotton-anarkali-kurta",
    title: "Rose Cotton Anarkali Kurta",
    tone: "rose",
    colour: "Rose",
    price: 2490,
    compareAt: 2990,
    tags: ["anarkali", "everyday", "bestseller"],
    attributes: { fabric: "Cotton", occasion: "Everyday", embroidery: "Block print", pieces: "1" },
  },
  {
    handle: "charcoal-sequin-indo-western-gown",
    title: "Charcoal Sequin Indo-Western Gown",
    tone: "charcoal",
    colour: "Charcoal",
    price: 12990,
    tags: ["indo-western", "party-wear", "trending"],
    attributes: { fabric: "Georgette", occasion: "Party", embroidery: "Sequin", pieces: "1" },
  },
  {
    handle: "emerald-banarasi-kurta-set",
    title: "Emerald Banarasi Kurta Set",
    tone: "emerald",
    colour: "Emerald",
    price: 5490,
    tags: ["kurta-sets", "festive"],
    attributes: {
      fabric: "Banarasi silk",
      occasion: "Festive",
      embroidery: "Woven zari",
      pieces: "3",
    },
  },
];

export const sampleProducts: Product[] = seeds.map(build);
