import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageTransition } from "@/components/page-transition";
import { ProductView } from "@/components/product-view";
import { getProduct } from "@/lib/shopify";

/** Pages are made on first visit, then kept and refreshed. */
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/products/[handle]">): Promise<Metadata> {
  const product = await getProduct((await params).handle);
  return product ? { title: product.title, description: product.description || undefined } : {};
}

export default async function ProductPage({ params }: PageProps<"/products/[handle]">) {
  const product = await getProduct((await params).handle);
  if (!product) notFound();

  return (
    <PageTransition>
      <main className="min-h-svh pb-24 md:pb-0">
        <ProductView product={product} />
      </main>
    </PageTransition>
  );
}
