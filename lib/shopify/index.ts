import { cache } from "react";
import { shopifyQuery } from "./client";
import type { Collection, CollectionLink, CollectionSummary, Money, Product, ProductImage, ProductSummary } from "./types";

export type Nodes<T> = { nodes: T[] };
export type ShopifyImage = { url: string; altText: string | null; width: number; height: number };
type ShopifySummary = {
  handle: string;
  title: string;
  availableForSale: boolean;
  featuredImage: ShopifyImage | null;
  priceRange: { minVariantPrice: Money; maxVariantPrice: Money };
};
type ShopifyProduct = ShopifySummary & {
  description: string;
  metafields: ({ key: string; value: string } | null)[];
  images: Nodes<ShopifyImage>;
  options: { name: string; optionValues: { name: string }[] }[];
  variants: Nodes<{
    id: string;
    availableForSale: boolean;
    price: Money;
    image: ShopifyImage | null;
    selectedOptions: { name: string; value: string }[];
  }>;
};

/** Product metafields in the "custom" namespace, in the order they are listed on the page. */
const SPECS = [
  { key: "dimensions", label: "Dimensions" },
  { key: "materials", label: "Materials" },
  { key: "light_source", label: "Light source" },
  { key: "power_w", label: "Power", unit: "W" },
  { key: "brightness_lm", label: "Brightness", unit: "lm" },
  { key: "colour_temperature_k", label: "Colour temperature", unit: "K" },
  { key: "dimmable", label: "Dimmable" },
  { key: "cable_length", label: "Cable length" },
  { key: "ip_rating", label: "IP rating" },
];
const SPEC_IDENTIFIERS = SPECS.map(({ key }) => `{ namespace: "custom", key: "${key}" }`).join(" ");

export const IMAGE = `url altText width height`;
const SUMMARY = `
  handle title availableForSale
  featuredImage { ${IMAGE} }
  priceRange {
    minVariantPrice { amount currencyCode }
    maxVariantPrice { amount currencyCode }
  }
`;

export function toImage(image: ShopifyImage | null, fallbackAlt: string): ProductImage | null {
  if (!image) return null;
  const { url, altText, width, height } = image;
  return { url, alt: altText || fallbackAlt, width, height };
}

function toSpecs(metafields: ShopifyProduct["metafields"]) {
  const values = new Map(metafields.flatMap((field) => (field ? [[field.key, field.value] as const] : [])));
  return SPECS.flatMap(({ key, label, unit }) => {
    let value = values.get(key);
    if (!value) return [];
    if (value === "true" || value === "false") value = value === "true" ? "Yes" : "No";
    return [{ label, value: unit ? `${value} ${unit}` : value }];
  });
}

function toSummary(product: ShopifySummary): ProductSummary {
  const { minVariantPrice, maxVariantPrice } = product.priceRange;
  return {
    handle: product.handle,
    title: product.title,
    available: product.availableForSale,
    price: minVariantPrice,
    priceVaries: Number(maxVariantPrice.amount) > Number(minVariantPrice.amount),
    image: toImage(product.featuredImage, product.title),
  };
}

/** Collections that have something in them, with a few photos and how many products each holds. */
export async function getCollections(): Promise<CollectionSummary[]> {
  // The Storefront API has no product count, so this counts the products, up to 100 per collection.
  const { collections } = await shopifyQuery<{
    collections: Nodes<{
      handle: string;
      title: string;
      image: ShopifyImage | null;
      products: Nodes<{ featuredImage: ShopifyImage | null }> & { pageInfo: { hasNextPage: boolean } };
    }>;
  }>(`{
    collections(first: 50) {
      nodes {
        handle title
        image { ${IMAGE} }
        products(first: 100) { nodes { featuredImage { ${IMAGE} } } pageInfo { hasNextPage } }
      }
    }
  }`);
  return collections.nodes
    .filter(({ products }) => products.nodes.length > 0)
    .map(({ handle, title, image, products }) => ({
      handle,
      title,
      images: [image, ...products.nodes.map(({ featuredImage }) => featuredImage)]
        .flatMap((photo) => toImage(photo, title) ?? [])
        .slice(0, 3),
      productCount: products.nodes.length,
      hasMore: products.pageInfo.hasNextPage,
    }));
}

/** The three newest collections that have something in them, for the menu. Empty if Shopify can't be reached. */
export async function getRecentCollections(): Promise<CollectionLink[]> {
  try {
    // The Storefront API can't sort by creation date, but newer collections have higher ids.
    const { collections } = await shopifyQuery<{
      collections: Nodes<CollectionLink & { products: Nodes<{ id: string }> }>;
    }>(`{
      collections(first: 20, sortKey: ID, reverse: true) {
        nodes { handle title products(first: 1) { nodes { id } } }
      }
    }`);
    return collections.nodes
      .filter(({ products }) => products.nodes.length > 0)
      .slice(0, 3)
      .map(({ handle, title }) => ({ handle, title }));
  } catch (error) {
    // This is on every page, so it must not take them down.
    console.error("Could not load recent collections", error);
    return [];
  }
}

/** Null when there is no such collection. */
export const getCollection = cache(async (handle: string): Promise<Collection | null> => {
  const { collection } = await shopifyQuery<{
    collection: { handle: string; title: string; description: string; products: Nodes<ShopifySummary> } | null;
  }>(
    `query ($handle: String!) {
      collection(handle: $handle) {
        handle title description
        products(first: 100) { nodes { ${SUMMARY} } }
      }
    }`,
    { handle },
  );
  return collection && { ...collection, products: collection.products.nodes.map(toSummary) };
});

/** Null when there is no such product. */
export const getProduct = cache(async (handle: string): Promise<Product | null> => {
  const { product } = await shopifyQuery<{ product: ShopifyProduct | null }>(
    `query ($handle: String!) {
      product(handle: $handle) {
        ${SUMMARY}
        description
        metafields(identifiers: [${SPEC_IDENTIFIERS}]) { key value }
        images(first: 20) { nodes { ${IMAGE} } }
        options { name optionValues { name } }
        variants(first: 100) {
          nodes {
            id availableForSale
            price { amount currencyCode }
            image { ${IMAGE} }
            selectedOptions { name value }
          }
        }
      }
    }`,
    { handle },
  );
  if (!product) return null;

  return {
    ...toSummary(product),
    description: product.description,
    specs: toSpecs(product.metafields),
    images: product.images.nodes.map((image) => toImage(image, product.title)!),
    // Shopify gives a product without options a single made-up one; a lone value is no choice either way.
    options: product.options
      .filter(({ optionValues }) => optionValues.length > 1)
      .map(({ name, optionValues }) => ({ name, values: optionValues.map((value) => value.name) })),
    variants: product.variants.nodes.map(({ id, availableForSale, price, image, selectedOptions }) => ({
      id,
      available: availableForSale,
      price,
      image: toImage(image, product.title),
      selection: Object.fromEntries(selectedOptions.map(({ name, value }) => [name, value])),
    })),
  };
});

/** Products matching what was typed, best first. The last word may be unfinished. */
export async function searchProducts(query: string): Promise<ProductSummary[]> {
  const { search } = await shopifyQuery<{ search: Nodes<ShopifySummary> }>(
    `query ($query: String!) {
      search(query: $query, types: [PRODUCT], prefix: LAST, first: 60) {
        nodes { ... on Product { ${SUMMARY} } }
      }
    }`,
    { query },
  );
  return search.nodes.map(toSummary);
}
