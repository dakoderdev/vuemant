"use client";

import Image from "next/image";
import { useState, ViewTransition } from "react";
import { AddToCart } from "@/components/add-to-cart";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/shopify/types";

/**
 * Photos on the left. On the right a column as tall as the screen: what it is at the top, buying it at the bottom.
 * Price, stock and lead photo follow the chosen variant.
 */
export function ProductView({ product }: { product: Product }) {
  const { handle, title, description, specs, images, options, variants } = product;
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
      <div className="grid content-start justify-items-center gap-2 px-6 pt-20 md:min-h-svh md:content-center md:pb-20">
        {photos.length === 0 && <div className="aspect-[3/4] h-[55svh] max-w-full bg-off-black" />}
        {photos.map(({ url, alt }, index) => (
          // The lead photo grows out of the product's card.
          <ViewTransition key={index} name={index === 0 ? `product-${handle}` : undefined} share="photo" default="none">
            <div className="relative aspect-[3/4] h-[55svh] max-w-full bg-off-black">
              <Image
                src={url}
                alt={alt}
                fill
                preload={index === 0}
                sizes="(min-width: 768px) 42vh, 75vw"
                className="object-cover"
              />
            </div>
          </ViewTransition>
        ))}
      </div>

      <div className="mt-8 flex flex-col justify-between gap-12 px-6 md:sticky md:top-0 md:mt-0 md:min-h-svh md:self-start md:px-8 md:pt-32 md:pb-8">
        <div className="pl-1">
          <h1 className="w-fit pb-1 text-4xl leading-[1.05] tracking-tighter text-balance lg:text-6xl">{title}</h1>
          {description && (
            <p className="mt-6 max-w-[38ch] text-lg leading-snug text-pretty whitespace-pre-line text-white/80">
              {description}
            </p>
          )}
          {specs.length > 0 && (
            <dl className="mt-6 grid max-w-xl grid-cols-2 gap-x-4 gap-y-3 border-t border-white/20 pt-4 text-sm leading-snug lg:grid-cols-3">
              {specs.map(({ label, value }) => (
                <div key={label}>
                  <dt className="text-white/60">{label}</dt>
                  <dd className="tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        <div>
          {options.map(({ name, values }) => (
            <fieldset key={name} className="mb-8">
              <legend className="pl-1 text-lg leading-tight">
                {name} <span className="ml-2 text-white/70">{selection[name]}</span>
              </legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {values.map((value) => {
                  const available = matching({ ...selection, [name]: value })?.available;
                  return (
                    <label
                      key={value}
                      className={`flex min-h-11 cursor-pointer items-center border border-white/30 px-4 transition-colors hover:border-white/70 has-checked:border-transparent has-checked:ribbed-glass has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-white motion-reduce:transition-none ${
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

          <div aria-live="polite" className="mb-6 flex items-baseline justify-between gap-4 border-t border-white/20 pt-6 pl-1">
            <p className="text-2xl leading-tight tracking-tight tabular-nums">{formatPrice(variant?.price ?? product.price)}</p>
            <p className="text-lg leading-tight text-white/70">
              {!variant ? "Unavailable" : variant.available ? "In stock" : "Sold out"}
            </p>
          </div>

          <AddToCart key={variant?.id} variant={variant} />
        </div>
      </div>
    </div>
  );
}
