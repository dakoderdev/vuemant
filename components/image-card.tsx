import Image from "next/image";
import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";
import type { ProductImage } from "@/lib/shopify/types";

type ImageCardProps = {
  href: string;
  image: ProductImage | null;
  /** Shared with the picture on the linked page, so one moves into the other. Must be unique on the page. */
  transitionName: string;
  children: ReactNode;
};

/** A linked picture with its caption below. The caption names it, so the picture needs no alt text. */
export function ImageCard({ href, image, transitionName, children }: ImageCardProps) {
  return (
    <Link href={href} className="group block">
      <ViewTransition name={transitionName} share="photo" default="none">
        <div className="relative aspect-[3/4] overflow-hidden bg-off-black">
          {image && (
            <Image
              src={image.url}
              alt=""
              fill
              sizes="(min-width: 1024px) 31vw, (min-width: 640px) 47vw, 100vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.02] motion-reduce:transition-none"
            />
          )}
        </div>
      </ViewTransition>
      <div className="mt-3 flex justify-between gap-4 text-lg leading-tight">{children}</div>
    </Link>
  );
}

/**
 * On phones, the first four cards as a 2x2 grid with stacked captions. From `sm` up, one line that scrolls sideways,
 * bleeding to the screen edges. The next card peeks in to show there is more.
 */
const ROW =
  "mt-6 grid gap-x-4 gap-y-8 max-sm:grid-cols-2 max-sm:[&>li:nth-child(n+5)]:hidden max-sm:[&_a>div:last-child]:flex-col max-sm:[&_a>div:last-child]:gap-1 sm:-mx-6 sm:snap-x sm:snap-mandatory sm:scroll-px-6 sm:grid-flow-col sm:auto-cols-[44%] sm:gap-x-8 sm:overflow-x-auto sm:px-6 sm:[scrollbar-width:none] sm:*:snap-start md:-mx-8 md:scroll-px-8 md:px-8 lg:auto-cols-[30%]";
const GRID = "mt-16 grid gap-x-8 gap-y-12 sm:grid-cols-2 md:mt-24 lg:grid-cols-3";

export function CardGrid({ children, row = false }: { children: ReactNode; row?: boolean }) {
  return <ul className={row ? ROW : GRID}>{children}</ul>;
}
