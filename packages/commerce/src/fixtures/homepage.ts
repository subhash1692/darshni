import type { Homepage } from "../types.ts";
import { sampleImage } from "./sample-image.ts";

const c = (handle: string) => `/collections/${handle}`;

export const sampleHomepage: Homepage = {
  isSample: true,
  announcements: [
    "Sample announcement · Free shipping across India on prepaid orders",
    "Sample announcement · New festive edit now live",
  ],
  sections: [
    {
      type: "hero",
      eyebrow: "The Festive Edit",
      heading: "Beautifully Indian.",
      body: "Heirloom craft, cut for the way you celebrate today.",
      primaryCta: { label: "Shop the edit", href: c("festive-heritage") },
      secondaryCta: { label: "Explore weddings", href: c("the-wedding-edit") },
      image: sampleImage("Festive campaign", "burgundy", "landscape", "top"),
    },
    {
      type: "tiles",
      id: "shop-by-category",
      heading: "Shop by category",
      layout: "category",
      tiles: [
        {
          title: "Designer Suits",
          href: c("salwar-kameez"),
          image: sampleImage("Designer Suits", "sage"),
        },
        { title: "Anarkali", href: c("anarkali-suits"), image: sampleImage("Anarkali", "ivory") },
        { title: "Lehengas", href: c("lehengas"), image: sampleImage("Lehengas", "emerald") },
        {
          title: "Party Wear",
          href: c("party-wear"),
          image: sampleImage("Party Wear", "charcoal"),
        },
        {
          title: "Indo-Western",
          href: c("indo-western"),
          image: sampleImage("Indo-Western", "rose"),
        },
        {
          title: "Unstitched",
          href: c("unstitched"),
          image: sampleImage("Unstitched", "burgundy"),
        },
      ],
    },
    {
      type: "productRail",
      id: "new-arrivals",
      heading: "New arrivals",
      collectionHandle: "new-arrivals",
      viewAll: { label: "View all new arrivals", href: c("new-arrivals") },
    },
    {
      type: "productRail",
      id: "trending",
      heading: "Trending now",
      collectionHandle: "trending",
      viewAll: { label: "View all trending", href: c("trending") },
    },
    {
      type: "tiles",
      id: "shop-by-occasion",
      heading: "Shop by occasion",
      layout: "occasion",
      tiles: [
        {
          title: "Wedding",
          href: c("the-wedding-edit"),
          image: sampleImage("Wedding", "emerald", "square"),
        },
        {
          title: "Festive",
          href: c("festive-heritage"),
          image: sampleImage("Festive", "burgundy", "square"),
        },
        {
          title: "Party",
          href: c("party-wear"),
          image: sampleImage("Party", "charcoal", "square"),
        },
        {
          title: "Everyday",
          href: c("everyday"),
          image: sampleImage("Everyday", "sage", "square"),
        },
      ],
    },
    {
      type: "collections",
      heading: "Signature collections",
      collectionHandles: ["the-wedding-edit", "festive-heritage", "after-dark"],
    },
    {
      type: "productRail",
      id: "bestsellers",
      heading: "Bestsellers",
      collectionHandle: "bestsellers",
      viewAll: { label: "View all bestsellers", href: c("bestsellers") },
    },
    {
      type: "editorial",
      heading: "The art of chikankari",
      body: "Sample editorial copy. A short story about the craft, the artisans and the hands behind each piece will live here.",
      image: sampleImage("Editorial", "ivory", "landscape"),
      cta: { label: "Read the story", href: "/pages/our-story" },
    },
    {
      type: "testimonials",
      heading: "From our customers",
      items: [],
    },
    {
      type: "brandStory",
      heading: "Made with intention",
      body: "Sample brand story. DARSHNI brings India's textile heritage to modern wardrobes — thoughtfully designed, carefully made, and meant to be worn often.",
      image: sampleImage("Our story", "emerald"),
    },
    {
      type: "instagram",
      heading: "Follow the story",
      handle: "@darshni",
      profileUrl: "https://www.instagram.com/",
    },
    {
      type: "newsletter",
      heading: "First to know",
      body: "New collections, early access and stories from the atelier.",
    },
  ],
};
