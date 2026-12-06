import { sampleHomepage } from "../fixtures/homepage.ts";
import { buildLaunchHomepage, LAUNCH_COLLECTION } from "./launch-homepage.ts";
import type { CommerceProvider } from "../provider.ts";
import type { Collection, PageInfo, ProductConnection, ProductQuery } from "../types.ts";
import { createShopifyCart } from "./cart.ts";
import { createShopifyClient, type ShopifyConfig, type ShopifyRequest } from "./client.ts";
import {
  allProductsSort,
  collectionSort,
  mapCollection,
  mapFilters,
  mapMenuItems,
  mapPageInfo,
  mapProduct,
  pageArgs,
  searchSort,
  toShopifyFilter,
  type ShopifyCollection,
  type ShopifyFilter,
  type ShopifyMenuItem,
  type ShopifyProduct,
} from "./mappers.ts";
import {
  ALL_PRODUCTS_QUERY,
  COLLECTION_PRODUCTS_QUERY,
  COLLECTION_QUERY,
  COLLECTIONS_QUERY,
  MENU_QUERY,
  PAGE_QUERY,
  POLICIES_QUERY,
  PRODUCT_QUERY,
  productsByHandlesQuery,
  RECOMMENDATIONS_QUERY,
  SEARCH_QUERY,
} from "./queries.ts";

type ProductPage = { nodes: ShopifyProduct[]; pageInfo: PageInfo };

/** Our menu handles → Shopify's default menu handles. */
const MENU_HANDLES: Record<string, string> = { main: "main-menu", footer: "footer" };

/** Shopify themes treat /collections/all as "every product"; it isn't a real collection. */
const ALL: Collection = {
  id: "all",
  handle: "all",
  title: "All products",
  description: "",
  image: null,
  isSample: false,
};

/** Default themes create a "frontpage" collection; it isn't meant for shoppers. */
const HIDDEN_COLLECTIONS = new Set(["frontpage"]);

export function createShopifyProvider(
  config: ShopifyConfig,
  request?: ShopifyRequest,
): CommerceProvider {
  const shopify = request ?? createShopifyClient(config);
  const ownHosts = [config.storeDomain];

  async function getCollectionRaw(handle: string): Promise<ShopifyCollection | null> {
    const data = await shopify<{ collection: ShopifyCollection | null }>(
      COLLECTION_QUERY,
      { handle },
      { tags: ["collections"] },
    );
    return data.collection;
  }

  async function allProducts(query: ProductQuery): Promise<ProductConnection> {
    const data = await shopify<{ products: ProductPage }>(
      ALL_PRODUCTS_QUERY,
      { ...pageArgs(query), ...allProductsSort(query.sort) },
      { tags: ["products"] },
    );
    // The root products query has no filter support; create an "all" collection to enable it.
    return {
      products: data.products.nodes.map(mapProduct),
      filters: [],
      pageInfo: mapPageInfo(data.products.pageInfo),
      totalCount: null,
    };
  }

  const provider: CommerceProvider = {
    name: "shopify",
    cart: createShopifyCart(shopify),

    async getHomepage() {
      // Real launch content from the store's newest products; sample layout only if there are none.
      // (A homepage metaobject, editable in Shopify, can replace this later.)
      // The layout calls this on every page, so a Shopify error must not take the site down.
      const products = await provider
        .getCollectionProducts(LAUNCH_COLLECTION, { limit: 3 })
        .catch(() => []);
      return buildLaunchHomepage(products) ?? sampleHomepage;
    },

    async getMenu(handle) {
      const data = await shopify<{ menu: { items: ShopifyMenuItem[] } | null }>(
        MENU_QUERY,
        { handle: MENU_HANDLES[handle] ?? handle },
        { tags: ["menus"] },
      );
      return data.menu ? { handle, items: mapMenuItems(data.menu.items, ownHosts) } : null;
    },

    async getCollection(handle) {
      const raw = await getCollectionRaw(handle);
      if (raw) return mapCollection(raw);
      return handle === "all" ? ALL : null;
    },

    async getCollections() {
      const data = await shopify<{ collections: { nodes: ShopifyCollection[] } }>(
        COLLECTIONS_QUERY,
        {},
        { tags: ["collections"] },
      );
      return data.collections.nodes
        .filter((c) => !HIDDEN_COLLECTIONS.has(c.handle))
        .map(mapCollection);
    },

    async getCollectionProducts(handle, options = {}) {
      const page = await provider.getCollectionPage(handle, { first: options.limit ?? 100 });
      return page?.products ?? [];
    },

    async getCollectionPage(handle, query = {}) {
      const data = await shopify<{
        collection: { products: ProductPage & { filters: ShopifyFilter[] } } | null;
      }>(
        COLLECTION_PRODUCTS_QUERY,
        {
          handle,
          ...pageArgs(query),
          ...collectionSort(query.sort),
          filters: (query.filters ?? []).map(toShopifyFilter),
        },
        { tags: ["collections", "products"] },
      );
      if (!data.collection) return handle === "all" ? allProducts(query) : null;
      const { products } = data.collection;
      return {
        products: products.nodes.map(mapProduct),
        filters: mapFilters(products.filters),
        pageInfo: mapPageInfo(products.pageInfo),
        totalCount: null,
      };
    },

    async searchProducts(term, query = {}) {
      const q = term.trim();
      if (!q) {
        return {
          products: [],
          filters: [],
          pageInfo: {
            hasNextPage: false,
            hasPreviousPage: false,
            startCursor: null,
            endCursor: null,
          },
          totalCount: 0,
        };
      }
      const data = await shopify<{
        search: {
          totalCount: number;
          productFilters: ShopifyFilter[];
          pageInfo: PageInfo;
          nodes: Array<ShopifyProduct | Record<string, never>>;
        };
      }>(
        SEARCH_QUERY,
        {
          query: q,
          ...pageArgs(query),
          ...searchSort(query.sort),
          filters: (query.filters ?? []).map(toShopifyFilter),
        },
        { tags: ["products"] },
      );
      return {
        products: data.search.nodes
          .filter((n): n is ShopifyProduct => "handle" in n)
          .map(mapProduct),
        filters: mapFilters(data.search.productFilters),
        pageInfo: mapPageInfo(data.search.pageInfo),
        totalCount: data.search.totalCount,
      };
    },

    async getProduct(handle) {
      const data = await shopify<{ product: ShopifyProduct | null }>(
        PRODUCT_QUERY,
        { handle },
        { tags: ["products"] },
      );
      return data.product ? mapProduct(data.product) : null;
    },

    async getProductsByHandles(handles) {
      const list = handles.slice(0, 24);
      if (list.length === 0) return [];
      const variables = Object.fromEntries(list.map((h, i) => [`h${i}`, h]));
      const data = await shopify<Record<string, ShopifyProduct | null>>(
        productsByHandlesQuery(list.length),
        variables,
        { tags: ["products"] },
      );
      return list.flatMap((_, i) => {
        const p = data[`p${i}`];
        return p ? [mapProduct(p)] : [];
      });
    },

    async getPolicy(handle) {
      type RawPolicy = { title: string; handle: string; body: string } | null;
      const data = await shopify<{
        shop: {
          privacyPolicy: RawPolicy;
          refundPolicy: RawPolicy;
          shippingPolicy: RawPolicy;
          termsOfService: RawPolicy;
        };
      }>(POLICIES_QUERY, {}, { tags: ["content"] });
      const policy = Object.values(data.shop).find((p) => p?.handle === handle);
      return policy
        ? { handle: policy.handle, title: policy.title, body: policy.body, isSample: false }
        : null;
    },

    async getPage(handle) {
      const data = await shopify<{
        page: {
          title: string;
          handle: string;
          body: string;
          seo: { title: string | null; description: string | null } | null;
        } | null;
      }>(PAGE_QUERY, { handle }, { tags: ["content"] });
      const p = data.page;
      return p
        ? {
            handle: p.handle,
            title: p.title,
            body: p.body,
            seoTitle: p.seo?.title ?? null,
            seoDescription: p.seo?.description ?? null,
            isSample: false,
          }
        : null;
    },

    async getProductRecommendations(handle) {
      const data = await shopify<{ productRecommendations: ShopifyProduct[] | null }>(
        RECOMMENDATIONS_QUERY,
        { handle },
        { tags: ["products"] },
      );
      return (data.productRecommendations ?? []).slice(0, 4).map(mapProduct);
    },
  };

  return provider;
}
