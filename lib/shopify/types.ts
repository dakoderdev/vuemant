/** What the pages work with. Shopify's own response shapes stay inside lib/shopify. */

export type Money = { amount: string; currencyCode: string };

export type ProductImage = { url: string; alt: string; width: number; height: number };

export type Variant = {
  id: string;
  available: boolean;
  price: Money;
  image: ProductImage | null;
  /** Option name to chosen value, such as { "Glass finish": "Amber" }. */
  selection: Record<string, string>;
};

export type ProductSummary = {
  handle: string;
  title: string;
  available: boolean;
  /** Lowest price across the variants. */
  price: Money;
  /** Whether other variants cost more than `price`. */
  priceVaries: boolean;
  image: ProductImage | null;
};

export type Product = ProductSummary & {
  description: string;
  images: ProductImage[];
  /** Empty when the product comes in a single version. */
  options: { name: string; values: string[] }[];
  variants: Variant[];
};

export type CollectionSummary = {
  handle: string;
  title: string;
  /** Up to three: its own image if it has one, then its first products'. */
  images: ProductImage[];
  productCount: number;
  /** Whether it holds more than were counted. */
  hasMore: boolean;
};

export type Collection = { handle: string; title: string; description: string; products: ProductSummary[] };
