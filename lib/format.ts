import type { Money } from "./shopify/types";

export function formatPrice({ amount, currencyCode }: Money) {
  const price = new Intl.NumberFormat("en", { style: "currency", currency: currencyCode }).format(Number(amount));
  return price.includes(currencyCode) ? price : `${price} ${currencyCode}`;
}
