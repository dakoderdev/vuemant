import { cookies } from "next/headers";
import { IMAGE, toImage, type Nodes, type ShopifyImage } from ".";
import { shopifyQuery } from "./client";
import type { Cart, Money } from "./types";

type ShopifyCart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: { subtotalAmount: Money };
  lines: Nodes<{
    id: string;
    quantity: number;
    cost: { totalAmount: Money };
    merchandise: {
      id: string;
      price: Money;
      image: ShopifyImage | null;
      selectedOptions: { name: string; value: string }[];
      product: { handle: string; title: string; featuredImage: ShopifyImage | null };
    };
  }>;
};
type CartChange = { cart: ShopifyCart | null; userErrors: { message: string }[] };

const COOKIE = "cart";
const COOKIE_DAYS = 10;

const CART = `
  id checkoutUrl totalQuantity
  cost { subtotalAmount { amount currencyCode } }
  lines(first: 100) {
    nodes {
      id quantity
      cost { totalAmount { amount currencyCode } }
      merchandise {
        ... on ProductVariant {
          id
          price { amount currencyCode }
          image { ${IMAGE} }
          selectedOptions { name value }
          product { handle title featuredImage { ${IMAGE} } }
        }
      }
    }
  }
`;
const CHANGE = `cart { ${CART} } userErrors { message }`;

function toCart({ id, checkoutUrl, totalQuantity, cost, lines }: ShopifyCart): Cart {
  return {
    id,
    checkoutUrl,
    count: totalQuantity,
    subtotal: cost.subtotalAmount,
    lines: lines.nodes.map(({ id, quantity, cost, merchandise: { product, ...variant } }) => ({
      id,
      variantId: variant.id,
      quantity,
      handle: product.handle,
      title: product.title,
      // "Default Title" is Shopify's stand-in for a product without options.
      choices: variant.selectedOptions
        .map(({ value }) => value)
        .filter((value) => value !== "Default Title")
        .join(", "),
      image: toImage(variant.image ?? product.featuredImage, product.title),
      price: variant.price,
      total: cost.totalAmount,
    })),
  };
}

async function change(mutation: string, variables: Record<string, unknown>): Promise<Cart> {
  const { result } = await shopifyQuery<{ result: CartChange }>(mutation, variables, { fresh: true });
  if (result.userErrors.length || !result.cart) {
    throw new Error(`Cart change failed: ${result.userErrors.map(({ message }) => message).join("; ") || "no cart"}`);
  }
  return toCart(result.cart);
}

/** This visitor's cart. Null before they add anything, and once it is paid for or has expired. */
export async function getCart(): Promise<Cart | null> {
  const id = (await cookies()).get(COOKIE)?.value;
  if (!id) return null;
  const { cart } = await shopifyQuery<{ cart: ShopifyCart | null }>(
    `query ($id: ID!) { cart(id: $id) { ${CART} } }`,
    { id },
    { fresh: true },
  );
  return cart && toCart(cart);
}

/** Adds to the visitor's cart, starting one if needed. Only for Server Actions, since it sets a cookie. */
export async function addLine(variantId: string, quantity: number): Promise<Cart> {
  const lines = [{ merchandiseId: variantId, quantity }];
  const current = await getCart();
  let cart = current
    ? await change(
        `mutation ($id: ID!, $lines: [CartLineInput!]!) { result: cartLinesAdd(cartId: $id, lines: $lines) { ${CHANGE} } }`,
        { id: current.id, lines },
      )
    : await change(
        `mutation ($lines: [CartLineInput!]!) { result: cartCreate(input: { lines: $lines }) { ${CHANGE} } }`,
        { lines },
      );

  // Shopify accepts a sold out variant as a line of 0. Take that back out.
  const empty = cart.lines.find((line) => line.variantId === variantId && line.quantity === 0);
  if (empty) cart = await setLineQuantity(cart.id, empty.id, 0);

  (await cookies()).set(COOKIE, cart.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: COOKIE_DAYS * 24 * 60 * 60,
  });
  return cart;
}

/** A quantity of 0 removes the line. */
export function setLineQuantity(cartId: string, lineId: string, quantity: number): Promise<Cart> {
  return quantity === 0
    ? change(
        `mutation ($id: ID!, $lineIds: [ID!]!) { result: cartLinesRemove(cartId: $id, lineIds: $lineIds) { ${CHANGE} } }`,
        { id: cartId, lineIds: [lineId] },
      )
    : change(
        `mutation ($id: ID!, $lines: [CartLineUpdateInput!]!) { result: cartLinesUpdate(cartId: $id, lines: $lines) { ${CHANGE} } }`,
        { id: cartId, lines: [{ id: lineId, quantity }] },
      );
}
