import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeading } from "@/components/page-heading";
import { PageTransition } from "@/components/page-transition";
import { ProductGrid } from "@/components/product-grid";
import { getCollection } from "@/lib/shopify";

/** Pages are made on first visit, then kept and refreshed. */
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/collections/[handle]">): Promise<Metadata> {
  const collection = await getCollection((await params).handle);
  return collection ? { title: collection.title, description: collection.description || undefined } : {};
}

export default async function CollectionPage({ params }: PageProps<"/collections/[handle]">) {
  const collection = await getCollection((await params).handle);
  if (!collection) notFound();

  return (
    <PageTransition>
      <main className="min-h-svh pb-24">
        <PageHeading
          title={collection.title}
          description={collection.products.length ? collection.description : "Nothing here yet."}
        />
        <div className="px-6 md:px-8">
          <ProductGrid products={collection.products} />
        </div>
      </main>
    </PageTransition>
  );
}
