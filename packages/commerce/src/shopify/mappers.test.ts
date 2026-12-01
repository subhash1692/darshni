import { describe, expect, it } from "vitest";
import {
  collectionSort,
  fromShopifyFilterInput,
  mapFilters,
  mapMenuItems,
  mapProduct,
  pageArgs,
  searchSort,
  toShopifyFilter,
  type ShopifyProduct,
} from "./mappers.ts";

const raw: ShopifyProduct = {
  id: "gid://shopify/Product/1",
  handle: "silk-suit",
  title: "Silk Suit",
  description: "A suit.",
  availableForSale: true,
  createdAt: "2026-11-01T00:00:00Z",
  tags: ["festive"],
  priceRange: {
    minVariantPrice: { amount: "4990.0", currencyCode: "INR" },
    maxVariantPrice: { amount: "4990.0", currencyCode: "INR" },
  },
  compareAtPriceRange: { maxVariantPrice: { amount: "0.0", currencyCode: "INR" } },
  images: {
    nodes: [
      { url: "https://cdn.shopify.com/a.jpg", altText: null, width: 800, height: 1000 },
      { url: "https://cdn.shopify.com/b.jpg", altText: "Back view", width: null, height: null },
    ],
  },
  options: [{ name: "Size", optionValues: [{ name: "S" }, { name: "M" }] }],
  variants: {
    nodes: [
      {
        id: "gid://shopify/ProductVariant/1",
        title: "S",
        sku: "",
        availableForSale: false,
        price: { amount: "4990.0", currencyCode: "INR" },
        compareAtPrice: { amount: "5990.0", currencyCode: "INR" },
        selectedOptions: [{ name: "Size", value: "S" }],
      },
    ],
  },
  metafields: [
    { key: "fabric", namespace: "custom", value: "Silk" },
    null,
    { key: "occasion", namespace: "custom", value: '["Wedding","Festive"]' },
    { key: "fabric", namespace: "other", value: "ignored" },
  ],
};

describe("mapProduct", () => {
  const p = mapProduct(raw);

  it("normalises Shopify quirks", () => {
    expect(p.compareAtPrice).toBeNull(); // "0.0" means no compare-at price
    expect(p.variants[0]?.sku).toBeNull(); // empty SKU
    expect(p.variants[0]?.compareAtPrice).toEqual({ amount: "5990.0", currencyCode: "INR" });
    expect(p.isSample).toBe(false);
  });

  it("fills missing alt text and image dimensions", () => {
    expect(p.images[0]).toMatchObject({ altText: "Silk Suit", width: 800 });
    expect(p.images[1]).toMatchObject({ altText: "Back view", width: 1000, height: 1250 });
  });

  it("maps custom metafields to attributes, flattening lists", () => {
    expect(p.attributes).toEqual({ fabric: "Silk", occasion: "Wedding, Festive" });
  });

  it("maps options", () => {
    expect(p.options).toEqual([{ name: "Size", values: ["S", "M"] }]);
  });

  it("hides Shopify's placeholder option on products without variants", () => {
    const [variant] = raw.variants.nodes;
    if (!variant) throw new Error("fixture variant missing");
    const single = mapProduct({
      ...raw,
      options: [{ name: "Title", optionValues: [{ name: "Default Title" }] }],
      variants: {
        nodes: [
          {
            ...variant,
            title: "Default Title",
            selectedOptions: [{ name: "Title", value: "Default Title" }],
          },
        ],
      },
    });
    expect(single.options).toEqual([]);
    expect(single.variants[0]?.selectedOptions).toEqual([
      { name: "Title", value: "Default Title" },
    ]);
  });
});

describe("filters", () => {
  it("parses Shopify JSON filter inputs", () => {
    expect(fromShopifyFilterInput('{"available":true}')).toEqual({ available: true });
    expect(fromShopifyFilterInput('{"price":{"min":0,"max":2500.5}}')).toEqual({
      price: { min: 0, max: 2500.5 },
    });
    expect(fromShopifyFilterInput('{"variantOption":{"name":"size","value":"M"}}')).toEqual({
      variantOption: { name: "size", value: "M" },
    });
    expect(
      fromShopifyFilterInput(
        '{"productMetafield":{"namespace":"custom","key":"fabric","value":"Silk"}}',
      ),
    ).toEqual({ attribute: { key: "fabric", value: "Silk" } });
  });

  it("drops filter types we don't model and bad JSON", () => {
    expect(fromShopifyFilterInput('{"tag":"sale"}')).toBeNull();
    expect(
      fromShopifyFilterInput('{"productMetafield":{"namespace":"x","key":"k","value":"v"}}'),
    ).toBeNull();
    expect(fromShopifyFilterInput("not json")).toBeNull();
  });

  it("round-trips our inputs to Shopify filters", () => {
    expect(toShopifyFilter({ attribute: { key: "fabric", value: "Silk" } })).toEqual({
      productMetafield: { namespace: "custom", key: "fabric", value: "Silk" },
    });
    expect(toShopifyFilter({ price: { max: 3000 } })).toEqual({ price: { max: 3000 } });
  });

  it("keeps only groups with usable values", () => {
    const mapped = mapFilters([
      {
        id: "filter.v.availability",
        label: "Availability",
        type: "LIST",
        values: [{ id: "a", label: "In stock", count: 3, input: '{"available":true}' }],
      },
      {
        id: "filter.p.tag",
        label: "Tag",
        type: "LIST",
        values: [{ id: "t", label: "sale", count: 1, input: '{"tag":"sale"}' }],
      },
      {
        id: "filter.v.price",
        label: "Price",
        type: "PRICE_RANGE",
        values: [{ id: "p", label: "Price", count: 0, input: '{"price":{"min":0,"max":9000}}' }],
      },
    ]);
    expect(mapped.map((f) => [f.id, f.type])).toEqual([
      ["filter.v.availability", "LIST"],
      ["filter.v.price", "PRICE_RANGE"],
    ]);
  });
});

describe("sorting and paging", () => {
  it("maps sort keys per Shopify context", () => {
    expect(collectionSort("newest")).toEqual({ sortKey: "CREATED", reverse: true });
    expect(collectionSort(undefined)).toEqual({ sortKey: "COLLECTION_DEFAULT", reverse: false });
    expect(searchSort("newest")).toEqual({ sortKey: "RELEVANCE", reverse: false });
    expect(searchSort("price-desc")).toEqual({ sortKey: "PRICE", reverse: true });
  });

  it("uses last/before for previous pages", () => {
    expect(pageArgs({})).toEqual({ first: 12 });
    expect(pageArgs({ after: "c1" })).toEqual({ first: 12, after: "c1" });
    expect(pageArgs({ before: "c0" })).toEqual({ last: 12, before: "c0" });
    expect(pageArgs({ first: 1000 })).toEqual({ first: 100 });
  });
});

describe("menus", () => {
  it("turns store URLs into relative paths and keeps external links", () => {
    const items = mapMenuItems(
      [
        { title: "Home", url: "https://darshni.myshopify.com/", type: "FRONTPAGE" },
        { title: "Catalog", url: "https://darshni.myshopify.com/collections/all", type: "CATALOG" },
        {
          title: "Shop",
          url: "https://darshni.in/collections/lehengas?sort=new",
          type: "COLLECTION",
          items: [{ title: "Blog", url: "https://medium.com/darshni", type: "HTTP" }],
        },
      ],
      ["darshni.in"],
    );
    expect(items.map((i) => i.href)).toEqual([
      "/",
      "/collections/all",
      "/collections/lehengas?sort=new",
    ]);
    expect(items[2]?.items[0]?.href).toBe("https://medium.com/darshni");
  });
});
