/** GraphQL documents. Verified against Storefront API 2026-10 and mock.shop (ADR-0009). */

export const ATTRIBUTE_KEYS = [
  "fabric",
  "occasion",
  "embroidery",
  "pieces",
  "stitching",
  "care",
  "origin",
] as const;
export const ATTRIBUTE_NAMESPACE = "custom";

const metafieldIdentifiers = ATTRIBUTE_KEYS.map(
  (key) => `{namespace: "${ATTRIBUTE_NAMESPACE}", key: "${key}"}`,
).join(", ");

export const PRODUCT_FIELDS = /* GraphQL */ `
  fragment ProductFields on Product {
    id
    handle
    title
    description
    availableForSale
    createdAt
    tags
    priceRange {
      minVariantPrice { amount currencyCode }
      maxVariantPrice { amount currencyCode }
    }
    compareAtPriceRange { maxVariantPrice { amount currencyCode } }
    images(first: 10) { nodes { url altText width height } }
    options(first: 10) { name optionValues { name } }
    variants(first: 100) {
      nodes {
        id
        title
        sku
        availableForSale
        price { amount currencyCode }
        compareAtPrice { amount currencyCode }
        selectedOptions { name value }
      }
    }
    metafields(identifiers: [${metafieldIdentifiers}]) { key namespace value }
  }
`;

const PAGE_FIELDS = `pageInfo { hasNextPage hasPreviousPage startCursor endCursor }`;
const FILTER_FIELDS = `id label type values { id label count input }`;
const COLLECTION_FIELDS = `id handle title description image { url altText width height }`;

export const COLLECTION_QUERY = `query Collection($handle: String!) { collection(handle: $handle) { ${COLLECTION_FIELDS} } }`;

export const COLLECTIONS_QUERY = `query Collections { collections(first: 100) { nodes { ${COLLECTION_FIELDS} } } }`;

export const COLLECTION_PRODUCTS_QUERY = `
  query CollectionProducts(
    $handle: String!
    $first: Int
    $last: Int
    $after: String
    $before: String
    $sortKey: ProductCollectionSortKeys
    $reverse: Boolean
    $filters: [ProductFilter!]
  ) {
    collection(handle: $handle) {
      products(
        first: $first
        last: $last
        after: $after
        before: $before
        sortKey: $sortKey
        reverse: $reverse
        filters: $filters
      ) {
        filters { ${FILTER_FIELDS} }
        ${PAGE_FIELDS}
        nodes { ...ProductFields }
      }
    }
  }
  ${PRODUCT_FIELDS}
`;

export const ALL_PRODUCTS_QUERY = `
  query AllProducts($first: Int, $last: Int, $after: String, $before: String, $sortKey: ProductSortKeys, $reverse: Boolean) {
    products(first: $first, last: $last, after: $after, before: $before, sortKey: $sortKey, reverse: $reverse) {
      ${PAGE_FIELDS}
      nodes { ...ProductFields }
    }
  }
  ${PRODUCT_FIELDS}
`;

export const SEARCH_QUERY = `
  query Search(
    $query: String!
    $first: Int
    $last: Int
    $after: String
    $before: String
    $sortKey: SearchSortKeys
    $reverse: Boolean
    $filters: [ProductFilter!]
  ) {
    search(
      query: $query
      types: [PRODUCT]
      unavailableProducts: LAST
      first: $first
      last: $last
      after: $after
      before: $before
      sortKey: $sortKey
      reverse: $reverse
      productFilters: $filters
    ) {
      totalCount
      productFilters { ${FILTER_FIELDS} }
      ${PAGE_FIELDS}
      nodes { ... on Product { ...ProductFields } }
    }
  }
  ${PRODUCT_FIELDS}
`;

export const PRODUCT_QUERY = `query Product($handle: String!) { product(handle: $handle) { ...ProductFields } } ${PRODUCT_FIELDS}`;

export const RECOMMENDATIONS_QUERY = `
  query Recommendations($handle: String!) { productRecommendations(productHandle: $handle) { ...ProductFields } }
  ${PRODUCT_FIELDS}
`;

/** One aliased `product(handle:)` per handle; Shopify has no batch lookup by handle. */
export function productsByHandlesQuery(count: number): string {
  const vars = Array.from({ length: count }, (_, i) => `$h${i}: String!`).join(", ");
  const fields = Array.from(
    { length: count },
    (_, i) => `p${i}: product(handle: $h${i}) { ...ProductFields }`,
  ).join("\n");
  return `query ProductsByHandles(${vars}) {\n${fields}\n} ${PRODUCT_FIELDS}`;
}

const MENU_ITEM = `title url type resource { ... on Collection { handle } ... on Product { handle } ... on Page { handle } }`;
export const MENU_QUERY = `
  query Menu($handle: String!) {
    menu(handle: $handle) { items { ${MENU_ITEM} items { ${MENU_ITEM} items { ${MENU_ITEM} } } } }
  }
`;

const POLICY_FIELDS = `title handle body`;
export const POLICIES_QUERY = `
  query Policies {
    shop {
      privacyPolicy { ${POLICY_FIELDS} }
      refundPolicy { ${POLICY_FIELDS} }
      shippingPolicy { ${POLICY_FIELDS} }
      termsOfService { ${POLICY_FIELDS} }
    }
  }
`;

export const PAGE_QUERY = `query Page($handle: String!) { page(handle: $handle) { title handle body seo { title description } } }`;
