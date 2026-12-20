"use client";

import { useState, useTransition } from "react";
import { addToCart } from "@/app/cart/actions";
import { useCart } from "@/components/cart-provider";
import { QuantityStepper } from "@/components/quantity-stepper";
import type { Variant } from "@/lib/shopify/types";

/** Give it the variant's id as `key`, so a message about one variant doesn't linger on the next. */
export function AddToCart({ variant }: { variant: Variant | undefined }) {
  const { setCart, openCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  if (!variant?.available) {
    return (
      <button type="button" disabled className="min-h-14 w-full border border-white/30 text-lg text-white/70">
        {variant ? "Sold out" : "Unavailable"}
      </button>
    );
  }

  function add() {
    if (pending) return;
    setMessage("");
    startTransition(async () => {
      try {
        const { cart, problem } = await addToCart(variant!.id, quantity);
        setCart(cart);
        setMessage(problem ?? "Added to your cart.");
      } catch {
        setMessage("That didn't go through. Please try again.");
      }
    });
  }

  return (
    <div>
      <div className="flex gap-2 *:first:h-14">
        <QuantityStepper label="Quantity" value={quantity} onChange={setQuantity} />
        <button
          type="button"
          onClick={add}
          aria-disabled={pending}
          className="h-14 grow cursor-pointer ribbed-glass px-6 text-lg transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white aria-disabled:cursor-default aria-disabled:opacity-70 motion-reduce:transition-none"
        >
          {pending ? "Adding…" : "Add to cart"}
        </button>
      </div>
      {/* Keeps its height while empty, so the controls above don't jump. */}
      <div className="mt-3 flex min-h-11 items-center justify-between gap-4 text-lg leading-tight">
        <p role="status">{message}</p>
        {message && (
          <button type="button" onClick={openCart} className="min-h-11 shrink-0 cursor-pointer underline underline-offset-4">
            View cart
          </button>
        )}
      </div>
    </div>
  );
}
