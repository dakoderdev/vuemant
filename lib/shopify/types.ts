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
  /** Filled-in specifications only, ready to show. */
  specs: { label: string; value: string }[];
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

export type CollectionLink = { handle: string; title: string };

export type Collection = { handle: string; title: string; description: string; products: ProductSummary[] };

export type CartLine = {
  id: string;
  variantId: string;
  /** 0 when it sold out after being added. */
  quantity: number;
  handle: string;
  title: string;
  /** Chosen option values, such as "Amber, Large". Empty when there was nothing to choose. */
  choices: string;
  image: ProductImage | null;
  price: Money;
  total: Money;
};

export type Cart = { id: string; checkoutUrl: string; count: number; subtotal: Money; lines: CartLine[] };
