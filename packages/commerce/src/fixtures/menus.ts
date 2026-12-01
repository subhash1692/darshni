import type { Menu } from "../types.ts";

const c = (handle: string) => `/collections/${handle}`;

export const sampleMenus: Menu[] = [
  {
    handle: "main",
    items: [
      { title: "New In", href: c("new-arrivals"), items: [] },
      {
        title: "Shop",
        href: c("all"),
        items: [
          {
            title: "Category",
            href: c("all"),
            items: [
              { title: "Designer Suits", href: c("salwar-kameez"), items: [] },
              { title: "Anarkali Suits", href: c("anarkali-suits"), items: [] },
              { title: "Lehengas", href: c("lehengas"), items: [] },
              { title: "Indo-Western", href: c("indo-western"), items: [] },
              { title: "Unstitched", href: c("unstitched"), items: [] },
            ],
          },
          {
            title: "Occasion",
            href: c("all"),
            items: [
              { title: "Wedding", href: c("the-wedding-edit"), items: [] },
              { title: "Festive", href: c("festive-heritage"), items: [] },
              { title: "Party", href: c("party-wear"), items: [] },
              { title: "Everyday", href: c("everyday"), items: [] },
            ],
          },
          {
            title: "Edits",
            href: c("all"),
            items: [
              { title: "Trending Now", href: c("trending"), items: [] },
              { title: "Bestsellers", href: c("bestsellers"), items: [] },
              { title: "After Dark", href: c("after-dark"), items: [] },
            ],
          },
        ],
      },
      { title: "Wedding", href: c("the-wedding-edit"), items: [] },
      { title: "Festive", href: c("festive-heritage"), items: [] },
      { title: "Our Story", href: "/pages/our-story", items: [] },
    ],
  },
  {
    handle: "footer",
    items: [
      {
        title: "Shop",
        href: c("all"),
        items: [
          { title: "New Arrivals", href: c("new-arrivals"), items: [] },
          { title: "Bestsellers", href: c("bestsellers"), items: [] },
          { title: "Lehengas", href: c("lehengas"), items: [] },
          { title: "Anarkali Suits", href: c("anarkali-suits"), items: [] },
        ],
      },
      {
        title: "Help",
        href: "/pages/help",
        items: [
          { title: "Shipping", href: "/policies/shipping-policy", items: [] },
          { title: "Returns & Exchanges", href: "/policies/refund-policy", items: [] },
          { title: "Size Guide", href: "/pages/size-guide", items: [] },
          { title: "Contact Us", href: "/pages/contact", items: [] },
        ],
      },
      {
        title: "DARSHNI",
        href: "/pages/our-story",
        items: [
          { title: "Our Story", href: "/pages/our-story", items: [] },
          { title: "Privacy Policy", href: "/policies/privacy-policy", items: [] },
          { title: "Terms of Service", href: "/policies/terms-of-service", items: [] },
        ],
      },
    ],
  },
];
