import type { Money } from "./shopify/types";

export function formatPrice({ amount, currencyCode }: Money) {
  return new Intl.NumberFormat("en", { style: "currency", currency: currencyCode }).format(Number(amount));
}
