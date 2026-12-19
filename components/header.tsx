"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState, type ComponentProps } from "react";
import { HeaderSearch } from "@/components/header-search";

const LINKS = [
  { href: "/collections", label: "Collections" },
  { href: "/#about", label: "About us" },
];
const SEARCH = { href: "/search", label: "Search" };
const CART = { href: "/cart", label: "Cart" };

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
export function Header() {
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [pastTop, setPastTop] = useState(false);
  const pathname = usePathname();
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
      className={`fixed inset-x-0 top-0 z-10 transition-colors duration-300 motion-reduce:transition-none ${
        solid ? "bg-black/50 text-white backdrop-blur-md" : "bg-transparent text-off-black"
      }`}
      onKeyDown={(event) => event.key === "Escape" && close()}
    >
      <nav aria-label="Main">
        <Link
          href="/"
          onClick={close}
          className={`absolute left-6 flex h-12 items-center text-+xl tracking-tighter transition-[top,opacity,visibility] duration-300 motion-reduce:transition-none ${
            scrolled ? "top-0" : "top-3.5 md:top-5"
          } ${solid || pathname !== "/" ? "visible opacity-100" : "invisible opacity-0"}`}
        >
          Vuement
        </Link>

        <ul className={`hidden transition-[padding] duration-300 motion-reduce:transition-none ${scrolled ? "py-3" : "pt-8 pb-6"} text-lg leading-tight md:grid md:grid-cols-[calc(50%_-_var(--step))_repeat(3,var(--step))] md:[--step:calc(22.5%_+_1.125rem)] lg:[--step:calc(100%/6_+_1.125rem)]`}>
          {LINKS.map(({ href, label }) => (
            <li key={href} className="pl-1 md:first:col-start-2">
              <NavLink href={href} className={UNDERLINE}>
                {label}
              </NavLink>
            </li>
          ))}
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
          <Link href={CART.href} aria-label={CART.label} onClick={close} className="grid size-11 place-items-center">
            <svg {...ICON}>
              <path d="M4.5 8.5h15v12h-15zM8.5 8.5v-5h7v5" />
            </svg>
          </Link>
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

        <ul id="mobile-menu" hidden={!open} className="px-6 pt-2 pb-6 text-2xl md:hidden">
          {[...LINKS, SEARCH].map(({ href, label }) => (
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
