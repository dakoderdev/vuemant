"use client";

import Image from "next/image";
import { useState } from "react";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/shopify/types";

/** Photos on the left, details on the right. Price, stock and lead photo follow the chosen variant. */
export function ProductView({ product }: { product: Product }) {
  const { title, description, images, options, variants } = product;
  const [selection, setSelection] = useState(
    () => (variants.find(({ available }) => available) ?? variants[0])?.selection ?? {},
  );
  const matching = (wanted: Record<string, string>) =>
    variants.find((variant) => options.every(({ name }) => variant.selection[name] === wanted[name]));
  const variant = matching(selection);

  const lead = variant?.image ?? images[0];
  const photos = lead ? [lead, ...images.filter(({ url }) => url !== lead.url)] : [];

  return (
    <div className="md:grid md:grid-cols-2">
      <div className="grid gap-2 md:min-h-svh">
        {photos.length === 0 && <div className="aspect-[3/4] bg-off-black" />}
        {photos.map(({ url, alt }, index) => (
          <div key={index} className="relative aspect-[3/4] bg-off-black">
            <Image
              src={url}
              alt={alt}
              fill
              preload={index === 0}
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>

      <div className="mt-8 pl-1 md:sticky md:top-0 md:mt-0 md:self-start md:px-8 md:pt-40 md:pb-16">
        <h1 className="text-glow pb-1 text-4xl leading-[1.05] tracking-tighter text-balance lg:text-6xl">{title}</h1>

        <div aria-live="polite" className="mt-6 flex gap-4 text-lg leading-tight">
          <p>{formatPrice(variant?.price ?? product.price)}</p>
          <p className="text-white/70">{!variant ? "Unavailable" : variant.available ? "In stock" : "Sold out"}</p>
        </div>

        {options.map(({ name, values }) => (
          <fieldset key={name} className="mt-10">
            <legend className="text-lg leading-tight text-[#ffe7c8]">{name}</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {values.map((value) => {
                const available = matching({ ...selection, [name]: value })?.available;
                return (
                  <label
                    key={value}
                    className={`flex min-h-11 cursor-pointer items-center border border-white/30 px-4 transition-colors hover:border-white/70 has-checked:border-[#ffd59a] has-checked:bg-[#ffd59a] has-checked:text-off-black has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-white motion-reduce:transition-none ${
                      available ? "" : "line-through opacity-60"
                    }`}
                  >
                    <input
                      type="radio"
                      name={name}
                      value={value}
                      checked={selection[name] === value}
                      onChange={() => setSelection({ ...selection, [name]: value })}
                      className="sr-only"
                    />
                    {value}
                    {!available && <span className="sr-only"> (unavailable)</span>}
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}

        {description && (
          <p className="mt-10 max-w-prose text-lg leading-snug text-pretty whitespace-pre-line text-white/80">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
