import type { ContentPage, Policy, PolicyHandle } from "../types.ts";

const note =
  "<p><em>Sample text for development. The real policy will be published from Shopify.</em></p>";

export const samplePolicies: Record<PolicyHandle, Policy> = {
  "privacy-policy": {
    handle: "privacy-policy",
    title: "Privacy Policy",
    body: `${note}<h2>What we collect</h2><p>Details you give us when you order or sign in, such as your name, email, phone and address.</p><h2>How we use it</h2><p>To deliver orders, provide customer support and, with your consent, send updates.</p>`,
    isSample: true,
  },
  "refund-policy": {
    handle: "refund-policy",
    title: "Returns & Exchanges",
    body: `${note}<h2>Exchanges</h2><p>Sample terms: unworn items with tags can be exchanged within a set number of days.</p>`,
    isSample: true,
  },
  "shipping-policy": {
    handle: "shipping-policy",
    title: "Shipping Policy",
    body: `${note}<h2>Delivery</h2><p>Shipping charges and timelines for your PIN code are shown at checkout.</p>`,
    isSample: true,
  },
  "terms-of-service": {
    handle: "terms-of-service",
    title: "Terms of Service",
    body: `${note}<h2>Using this site</h2><p>Sample terms for development.</p>`,
    isSample: true,
  },
};

export const samplePages: ContentPage[] = [
  {
    handle: "our-story",
    title: "Our Story",
    body: "<p><em>Sample text.</em></p><p>DARSHNI brings India's textile heritage to modern wardrobes — thoughtfully designed, carefully made, and meant to be worn often.</p>",
    seoTitle: null,
    seoDescription: null,
    isSample: true,
  },
  {
    handle: "contact",
    title: "Contact Us",
    body: "<p><em>Sample text.</em></p><p>Write to us and we'll reply within one working day.</p>",
    seoTitle: null,
    seoDescription: null,
    isSample: true,
  },
  {
    handle: "size-guide",
    title: "Size Guide",
    body: "<p><em>Sample measurements.</em></p><table><thead><tr><th>Size</th><th>Bust (in)</th><th>Waist (in)</th></tr></thead><tbody><tr><td>S</td><td>34</td><td>28</td></tr><tr><td>M</td><td>36</td><td>30</td></tr></tbody></table>",
    seoTitle: null,
    seoDescription: null,
    isSample: true,
  },
  {
    handle: "help",
    title: "Help",
    body: "<p><em>Sample text.</em></p><p>Find answers about orders, delivery, returns and sizing.</p>",
    seoTitle: null,
    seoDescription: null,
    isSample: true,
  },
];
