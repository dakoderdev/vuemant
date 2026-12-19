"use client";

import Link from "next/link";
import { useEffect, useState, type ComponentProps } from "react";

const LINKS = [
  { href: "/collections", label: "Collections" },
  { href: "/#about", label: "About us" },
  { href: "/search", label: "Search" },
];
const CART = { href: "/cart", label: "Cart" };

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

/** Stays at the top of the viewport and gets a background once the page scrolls. */
export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [overDark, setDark] = useState(false);
  const dark = scrolled || open; // Preview: original look at the top, dark after. Use `overDark` to follow the section behind.
  const close = () => setOpen(false);

  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > 8);
      // Dark when a dark section sits behind the bar (24px is its midline).
      setDark(
        Array.from(document.querySelectorAll('[data-theme="dark"]')).some((section) => {
          const { top, bottom } = section.getBoundingClientRect();
          return top <= 24 && bottom > 24;
        }),
      );
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-10 ${dark ? "text-white" : "text-off-black"} transition-colors duration-300 motion-reduce:transition-none ${
        scrolled || open ? `${dark ? "bg-black/50" : "bg-[#f4ece2]/30"} backdrop-blur-md` : "bg-transparent"
      }`}
      onKeyDown={(event) => event.key === "Escape" && close()}
    >
      <nav aria-label="Main">
        <Link
          href="/"
          onClick={close}
          className={`absolute top-0 left-6 flex h-12 items-center text-+xl tracking-tighter transition-[opacity,visibility] duration-300 motion-reduce:transition-none ${
            scrolled || open ? "visible opacity-100" : "invisible opacity-0"
          }`}
        >
          Vuement
        </Link>

        <ul className={`hidden gap-8 pl-1 transition-[padding] duration-300 motion-reduce:transition-none ${scrolled ? "py-3" : "pt-8 pb-6"} text-lg leading-tight md:ml-[50%] md:flex md:w-[45%] lg:w-1/3`}>
          {LINKS.map(({ href, label }) => (
            <li key={href} className="first:shrink-0 first:basis-[calc(50%-1rem)] nth-2:pl-1 max-lg:last:-ml-4">
              <NavLink href={href} className="underline-offset-4 hover:underline">
                {label}
              </NavLink>
            </li>
          ))}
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
          {LINKS.map(({ href, label }) => (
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
