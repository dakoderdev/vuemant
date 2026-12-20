import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeading } from "@/components/page-heading";
import { PageTransition } from "@/components/page-transition";
import { getCollections } from "@/lib/shopify";

export const metadata: Metadata = { title: "Collections" };

/** A list with several photos per row, so collections are not mistaken for products. */
export default async function CollectionsPage() {
  const collections = await getCollections();
  return (
    <PageTransition>
      <main className="min-h-svh pb-24">
        <PageHeading title="Collections" />
        {collections.length === 0 && <p className="mx-6 mt-14 pl-1 text-lg md:mx-8 md:mt-16">Nothing here yet.</p>}
        <ul className="mx-6 mt-14 grid gap-12 md:mx-8 md:mt-16 md:gap-8">
          {collections.map(({ handle, title, images, productCount, hasMore }, row) => (
            <li key={handle}>
              <Link
                href={`/collections/${handle}`}
                className="group grid gap-6 md:grid-cols-2 md:gap-0"
              >
                <div className="pl-1 md:pr-8">
                  <h2 className="text-2xl leading-tight tracking-tight lg:text-4xl">
                    {/* The header's growing underline, drawn as a background so it follows names that wrap. */}
                    <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-500 ease-out group-hover:bg-[length:100%_1px] group-focus-visible:bg-[length:100%_1px] motion-reduce:transition-none">
                      {title}
                    </span>
                  </h2>
                  <p className="mt-2 text-lg leading-tight text-white/70">
                    {`${productCount}${hasMore ? "+" : ""} ${productCount === 1 ? "product" : "products"}`}
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2 md:gap-8">
                  {images.map(({ url }, index) => (
                    <div key={index} className="relative aspect-[3/4] bg-off-black">
                      <Image
                        src={url}
                        alt=""
                        fill
                        loading={row === 0 ? "eager" : "lazy"}
                        sizes="(min-width: 768px) 15vw, 31vw"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </PageTransition>
  );
}
