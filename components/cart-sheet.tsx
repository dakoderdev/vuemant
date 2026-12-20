"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import { useCart } from "@/components/cart-provider";
import { CartView } from "@/components/cart-view";

/** The cart, sliding in from the right. A modal dialog, so the browser handles focus and Escape. */
export function CartSheet() {
  const { open, opened, closeCart } = useCart();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  // Clicks on the backdrop land on the dialog itself. Following a link closes it too.
  function onClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current || (event.target as Element).closest("a")) closeCart();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cart-title"
      onClose={closeCart}
      onClick={onClick}
      data-lenis-prevent
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-md translate-x-full bg-black text-white transition-[translate,display,overlay] transition-discrete duration-300 ease-out backdrop:bg-black/60 open:translate-x-0 motion-reduce:transition-none starting:open:translate-x-full"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between py-3 pr-3.5 pl-7">
          <h2 id="cart-title" className="text-2xl tracking-tighter">
            Cart
          </h2>
          <button type="button" aria-label="Close cart" onClick={closeCart} className="grid size-11 cursor-pointer place-items-center">
            <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1} aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </div>
        <div className="min-h-0 grow overflow-y-auto overscroll-contain">
          <CartView key={opened} />
        </div>
      </div>
    </dialog>
  );
}
