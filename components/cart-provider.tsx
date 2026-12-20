"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Cart } from "@/lib/shopify/types";

type CartState = {
  cart: Cart | null;
  setCart: (cart: Cart | null) => void;
  /** How many times the sheet has been opened, so each opening can start fresh. */
  opened: number;
  open: boolean;
  openCart: () => void;
  closeCart: () => void;
};

const CartContext = createContext<CartState | null>(null);

export function useCart() {
  const state = useContext(CartContext);
  if (!state) throw new Error("useCart needs a CartProvider");
  return state;
}

/** The visitor's cart and whether its sheet is open. Loaded in the browser, so pages can stay static. */
export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setLoaded] = useState<Cart | null>(null);
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(0);
  // Counts changes to the cart, so a slow load can't overwrite a newer one.
  const version = useRef(0);

  const setCart = useCallback((next: Cart | null) => {
    version.current++;
    setLoaded(next);
  }, []);

  const load = useCallback(() => {
    const started = ++version.current;
    fetch("/cart/contents")
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((next: Cart | null) => started === version.current && setLoaded(next))
      .catch(() => {}); // Keeps what it had.
  }, []);

  useEffect(load, [load]);

  // Reloads on opening, since it may have been paid for or changed in another tab.
  const openCart = useCallback(() => {
    setOpen(true);
    setOpened((count) => count + 1);
    load();
  }, [load]);
  const closeCart = useCallback(() => setOpen(false), []);

  return <CartContext value={{ cart, setCart, opened, open, openCart, closeCart }}>{children}</CartContext>;
}
