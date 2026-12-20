"use client";

import Link from "next/link";
import { useState } from "react";
import type { CollectionLink } from "@/lib/shopify/types";

type Props = {
  href: string;
  label: string;
  recent: CollectionLink[];
  linkClassName: string;
  /** Puts a background behind the list, for when the header has one too. */
  filled: boolean;
};

/** The Collections link in the desktop header. Hovering it, or reaching it by keyboard, lists the newest ones below. */
export function CollectionsMenu({ href, label, recent, linkClassName, filled }: Props) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div
      className="relative w-fit"
      onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(true)}
      onPointerLeave={close}
      // Only keyboard focus, so clicking a link doesn't bring the list back.
      onFocus={(event) => event.target.matches(":focus-visible") && setOpen(true)}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && close()}
      onKeyDown={(event) => event.key === "Escape" && close()}
    >
      <Link href={href} onClick={close} className={linkClassName}>
        {label}
      </Link>
      {recent.length > 0 && (
        // Starts 0.75rem down, where the header's own background ends. The strip above it (before:) lets the
        // pointer cross that gap without closing the list.
        // Names sit 3rem below the label and 2.5rem apart: whole steps of 4px, so on scaled screens
        // (125%, 150%) their underlines round to the same thickness as the label's.
        <ul
          className={`absolute top-[calc(100%+0.75rem)] -left-5 w-max px-5 pt-[calc(2.25rem-1lh)] whitespace-nowrap transition-[opacity,visibility,background-color] duration-300 before:absolute before:inset-x-0 before:bottom-full before:h-3 motion-reduce:transition-none ${
            filled ? "bg-black/50 backdrop-blur-md" : "bg-transparent"
          } ${
            open ? "visible opacity-100" : "invisible opacity-0"
          }`}
        >
          {recent.map(({ handle, title }) => (
            <li key={handle} className="h-10">
              <Link href={`/collections/${handle}`} onClick={close} className={linkClassName}>
                {title}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
