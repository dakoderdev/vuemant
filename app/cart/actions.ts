"use server";

import { MAX_QUANTITY } from "@/lib/quantity";
import { addLine, getCart, setLineQuantity } from "@/lib/shopify/cart";
import type { Cart } from "@/lib/shopify/types";

/** `cart` is the cart afterwards. `problem` is for the shopper, when they got less than they asked for. */
export type CartResult = { cart: Cart | null; problem?: string };

/** Actions can be called by anyone with any values, whatever their types say. */
function check(id: unknown, quantity: unknown, min: number) {
  const valid = typeof id === "string" && Number.isInteger(quantity) && Number(quantity) >= min && Number(quantity) <= MAX_QUANTITY;
  if (!valid) throw new Error("Invalid cart request");
}

export async function addToCart(variantId: string, quantity: number): Promise<CartResult> {
  check(variantId, quantity, 1);
  const held = (await getCart())?.lines.find((line) => line.variantId === variantId)?.quantity ?? 0;
  const cart = await addLine(variantId, quantity);
  const now = cart.lines.find((line) => line.variantId === variantId)?.quantity ?? 0;

  if (now === 0) return { cart, problem: "Sorry, this is sold out." };
  if (now < held + quantity) {
    return { cart, problem: `No more are available. You have ${now} in your cart.` };
  }
  return { cart };
}

/** A quantity of 0 removes the line. */
export async function updateLine(lineId: string, quantity: number): Promise<CartResult> {
  check(lineId, quantity, 0);
  const current = await getCart();
  // Paid for in another tab, or expired. The sheet then shows it as empty.
  const cart = current && (await setLineQuantity(current.id, lineId, quantity));
  if (!cart) return { cart: null };

  const now = cart.lines.find((line) => line.id === lineId)?.quantity ?? 0;
  return now < quantity
    ? { cart, problem: now ? `Only ${now} available.` : "Sorry, this is sold out." }
    : { cart };
}
