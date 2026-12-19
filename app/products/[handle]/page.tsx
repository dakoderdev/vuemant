import type { Metadata } from "next";
import { notFound } from "next/navigation";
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
    <main className="min-h-svh px-6 pt-20 pb-24 md:px-0 md:pt-0 md:pb-0">
      <ProductView product={product} />
    </main>
  );
}
