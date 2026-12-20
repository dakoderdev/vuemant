"use client";

import Image from "next/image";
import Link from "next/link";
import { useOptimistic, useRef, useState, useTransition } from "react";
import { updateLine } from "@/app/cart/actions";
import { useCart } from "@/components/cart-provider";
import { QuantityStepper } from "@/components/quantity-stepper";
import { formatPrice } from "@/lib/format";
import type { CartLine } from "@/lib/shopify/types";

export function CartView() {
  const { cart, setCart } = useCart();
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const [lines, setLine] = useOptimistic(cart?.lines ?? [], (lines, changed: { id: string; quantity: number }) =>
    lines.flatMap((line) => {
      if (line.id !== changed.id) return line;
      return changed.quantity ? { ...line, quantity: changed.quantity } : [];
    }),
  );
  const root = useRef<HTMLDivElement>(null);

  function change({ id, title }: CartLine, quantity: number) {
    setMessage("");
    // The button goes away with its line, so keep keyboard users in the cart.
    if (!quantity) root.current?.focus();
    startTransition(async () => {
      setLine({ id, quantity });
      try {
        const { cart, problem } = await updateLine(id, quantity);
        setCart(cart);
        setMessage(problem ? `${title}: ${problem}` : quantity ? "" : `${title} removed.`);
      } catch {
        setMessage("That didn't go through. Please try again.");
      }
    });
  }

  return (
    <div ref={root} tabIndex={-1} aria-label="Cart contents" role="group" className="px-6 pb-8 outline-none">
      <p role="status" className="min-h-6 pl-1 text-lg leading-tight text-[#ffe7c8]">
        {message}
      </p>

      {lines.length === 0 || !cart ? (
        <div className="mt-4 pl-1 text-lg">
          <p className="text-white/80">Your cart is empty.</p>
          <Link href="/collections" className="mt-4 inline-flex min-h-11 items-center underline underline-offset-4">
            See the collections
          </Link>
        </div>
      ) : (
        <div className="mt-4 grid gap-8">
          <ul>
            {lines.map((line) => (
              <li key={line.id} className="flex gap-4 py-6">
                <Link href={`/products/${line.handle}`} tabIndex={-1} aria-hidden="true" className="relative aspect-[3/4] w-24 shrink-0 self-start bg-off-black">
                  {line.image && <Image src={line.image.url} alt="" fill sizes="6rem" className="object-cover" />}
                </Link>
                <div className="flex min-w-0 grow flex-col justify-between gap-6 text-lg leading-tight">
                  <div className="flex flex-wrap justify-between gap-x-6 gap-y-1">
                    <div>
                      <h2>
                        <Link href={`/products/${line.handle}`} className="underline-offset-4 hover:underline">
                          {line.title}
                        </Link>
                      </h2>
                      {line.choices && <p className="mt-1 text-white/70">{line.choices}</p>}
                    </div>
                    <p className={`tabular-nums transition-opacity ${pending ? "opacity-50" : ""}`}>
                      {line.quantity ? formatPrice(line.total) : "Sold out"}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    {line.quantity > 0 && (
                      <QuantityStepper
                        label={`Quantity of ${line.title}`}
                        value={line.quantity}
                        onChange={(quantity) => change(line, quantity)}
                      />
                    )}
                    <button
                      type="button"
                      aria-label={`Remove ${line.title}`}
                      onClick={() => change(line, 0)}
                      className="min-h-11 cursor-pointer text-white/70 underline underline-offset-4 hover:text-white"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <section aria-label="Summary" className="text-lg leading-tight">
            <p className="flex justify-between gap-4">
              Subtotal
              <span className={`tabular-nums transition-opacity ${pending ? "opacity-50" : ""}`}>{formatPrice(cart.subtotal)}</span>
            </p>
            <p className="mt-3 text-white/70">Shipping and taxes are worked out at checkout.</p>
            {cart.count > 0 && (
              <a
                href={cart.checkoutUrl}
                className="mt-8 flex h-14 items-center justify-center ribbed-glass px-6 transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
              >
                Check out
              </a>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
