"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState, type ComponentProps } from "react";
import { useCart } from "@/components/cart-provider";
import { CollectionsMenu } from "@/components/collections-menu";
import { HeaderSearch } from "@/components/header-search";
import type { CollectionLink } from "@/lib/shopify/types";

const COLLECTIONS = { href: "/collections", label: "Collections" };
const ABOUT = { href: "/#about", label: "About us" };
const SEARCH = { href: "/search", label: "Search" };

/** A line that grows from the left on hover, matching the one in HeaderSearch. */
const UNDERLINE =
  "relative inline-block after:pointer-events-none after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-0 after:bg-current after:transition-[width] after:duration-500 after:ease-out hover:after:w-full focus-visible:after:w-full motion-reduce:after:transition-none";

const ICON = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1,
  "aria-hidden": true,
} as const;

/** Hash links are plain anchors, so Lenis (or the browser) does the scrolling rather than the router. */
function NavLink({ href, ...props }: ComponentProps<"a"> & { href: string }) {
  return href.includes("#") ? <a href={href} {...props} /> : <Link href={href} {...props} />;
}

/** Stays at the top of the viewport. Over the fluted glass it gets a background once the page scrolls. */
export function Header({ recentCollections }: { recentCollections: CollectionLink[] }) {
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [pastTop, setPastTop] = useState(false);
  const pathname = usePathname();
  // Vercel renders the home page as "/index" when it refreshes it in the background.
  const home = pathname === "/" || pathname === "/index";
  const { cart, openCart } = useCart();
  const count = cart?.count ?? 0;
  // Every page but a product opens with fluted glass to leave bare; products start with the compact bar.
  const scrolled = pathname.startsWith("/products/") || pastTop;
  // Dark text on the bare glass, white on a dark bar once scrolled, opened or searched.
  const solid = scrolled || open || searching;
  const close = () => setOpen(false);

  useEffect(() => {
    const update = () => setPastTop(window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header
      data-site-header
      className={`fixed inset-x-0 top-0 z-10 transition-colors duration-300 motion-reduce:transition-none ${
        solid ? "text-white" : "text-off-black"
      }`}
      onKeyDown={(event) => event.key === "Escape" && close()}
    >
      {/* A layer of its own: blur on the header itself would stop the collections list from blurring the page. */}
      <div
        aria-hidden="true"
        data-site-header-bar
        className={`absolute inset-0 -z-10 transition-colors duration-300 motion-reduce:transition-none ${
          solid ? "bg-black/50 backdrop-blur-md" : "bg-transparent"
        }`}
      />
      <nav aria-label="Main">
        <Link
          href="/"
          onClick={close}
          className={`absolute left-6 flex h-12 items-center text-+xl tracking-tighter transition-[top,opacity,visibility] duration-300 motion-reduce:transition-none ${
            scrolled ? "top-0" : "top-3.5 md:top-5"
          } ${solid || !home ? "visible opacity-100" : "invisible opacity-0"}`}
        >
          Vuement
        </Link>

        <ul className={`hidden transition-[padding] duration-300 motion-reduce:transition-none ${scrolled ? "py-3" : "pt-8 pb-6"} text-lg leading-tight md:grid md:grid-cols-[calc(50%_-_var(--step))_repeat(3,var(--step))] md:[--step:calc(22.5%_+_1.125rem)] lg:[--step:calc(100%/6_+_1.125rem)]`}>
          <li className="pl-1 md:col-start-2">
            <CollectionsMenu {...COLLECTIONS} recent={recentCollections} linkClassName={UNDERLINE} filled={scrolled} />
          </li>
          <li className="pl-1">
            <NavLink href={ABOUT.href} className={UNDERLINE}>
              {ABOUT.label}
            </NavLink>
          </li>
          {/* The field needs a wide screen. Others get a link to the search page, which has its own. */}
          <li className="pl-1 xl:hidden">
            <Link href={SEARCH.href} className={UNDERLINE}>
              {SEARCH.label}
            </Link>
          </li>
          <li className="hidden pl-1 xl:block">
            <Suspense fallback={<Link href={SEARCH.href} className={UNDERLINE}>{SEARCH.label}</Link>}>
              <HeaderSearch editing={searching} onEditingChange={setSearching} />
            </Suspense>
          </li>
        </ul>

        <div className={`flex justify-end gap-1 px-3.5 transition-all duration-300 motion-reduce:transition-none md:absolute md:right-3.5 md:p-0 ${scrolled ? "py-0.5 md:top-0.5" : "pt-4 pb-3 md:top-5"}`}>
          <button
            type="button"
            aria-label={count ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart"}
            aria-haspopup="dialog"
            onClick={() => {
              close();
              openCart();
            }}
            className="relative grid size-11 cursor-pointer place-items-center"
          >
            <svg {...ICON}>
              <path d="M4.5 8.5h15v12h-15zM8.5 8.5v-5h7v5" />
            </svg>
            {count > 0 && (
              <span aria-hidden="true" className="absolute inset-x-0 top-[1.2rem] text-center text-[0.6875rem] leading-none font-medium tabular-nums">
                {count}
              </span>
            )}
          </button>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(!open)}
            className="grid size-11 cursor-pointer place-items-center md:hidden"
          >
            <svg {...ICON}>
              <path d={open ? "M5 5l14 14M19 5L5 19" : "M3 8.5h18M3 15.5h18"} />
            </svg>
          </button>
        </div>

        <ul
          id="mobile-menu"
          hidden={!open}
          data-lenis-prevent
          className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto px-6 pt-2 pb-6 text-2xl md:hidden"
        >
          {recentCollections.length > 0 && (
            <li className="border-t border-current/30">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between py-3 pl-1 [&::-webkit-details-marker]:hidden">
                  {COLLECTIONS.label}
                  <svg {...ICON} className="transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none">
                    <path d="M6 9.5l6 6 6-6" />
                  </svg>
                </summary>
                <ul className="pb-3 text-lg leading-tight">
                  {recentCollections.map(({ handle, title }) => (
                    <li key={handle}>
                      <Link href={`/collections/${handle}`} onClick={close} className="block py-3 pl-5">
                        {title}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link href={COLLECTIONS.href} onClick={close} className="block py-3 pl-5">
                      All collections
                    </Link>
                  </li>
                </ul>
              </details>
            </li>
          )}
          {[...(recentCollections.length ? [] : [COLLECTIONS]), ABOUT, SEARCH].map(({ href, label }) => (
            <li key={href} className="border-t border-current/30">
              <NavLink href={href} onClick={close} className="block py-3 pl-1">
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
