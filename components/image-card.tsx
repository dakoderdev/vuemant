import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { ProductImage } from "@/lib/shopify/types";

/** A linked picture with its caption below. The caption names it, so the picture needs no alt text. */
export function ImageCard({ href, image, children }: { href: string; image: ProductImage | null; children: ReactNode }) {
  return (
    <Link href={href} className="group block">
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
      <div className="mt-3 flex justify-between gap-4 pl-1 text-lg leading-tight">{children}</div>
    </Link>
  );
}

export function CardGrid({ children }: { children: ReactNode }) {
  return <ul className="mt-16 grid gap-x-8 gap-y-12 sm:grid-cols-2 md:mt-24 lg:grid-cols-3">{children}</ul>;
}
