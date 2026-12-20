import type { Metadata } from "next";
import Form from "next/form";
import { PageHeading } from "@/components/page-heading";
import { PageTransition } from "@/components/page-transition";
import { ProductGrid } from "@/components/product-grid";
import { searchProducts } from "@/lib/shopify";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : (q ?? "")).trim();
  const products = query ? await searchProducts(query) : [];

  let summary = "Type what you're looking for.";
  if (query && !products.length) summary = "Nothing matches. Try another word.";
  else if (query) summary = products.length === 1 ? "1 product" : `${products.length} products`;

  return (
    <PageTransition>
      <main className="min-h-svh pb-24">
        <PageHeading title={query ? `“${query}”` : "Search"} description={summary} />
        {/* Wide screens type in the header instead. */}
        <Form action="/search" role="search" className="mt-8 mr-6 ml-7 flex gap-3 border-b border-current text-lg md:mr-8 md:ml-9 xl:hidden">
          <button type="submit" className="min-h-11 cursor-pointer">
            Search
          </button>
          <input
            key={query}
            name="q"
            type="text"
            enterKeyHint="search"
            autoComplete="off"
            aria-label="Search products"
            defaultValue={query}
            className="min-w-0 grow bg-transparent outline-none"
          />
        </Form>
        {products.length > 0 && (
          <div className="px-6 md:px-8">
            <ProductGrid products={products} />
          </div>
        )}
      </main>
    </PageTransition>
  );
}
