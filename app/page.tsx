import Link from "next/link";
import { About } from "@/components/about";
import { Hero } from "@/components/hero";
import { ImageSlider } from "@/components/image-slider";
import { PageTransition } from "@/components/page-transition";
import { ProductGrid } from "@/components/product-grid";
import { getCollection } from "@/lib/shopify";

const SLIDES = [
  { src: "/gallery-01.webp", alt: "Pendant light of folded mesh panels with wooden bars, glowing warm from below" },
  { src: "/gallery-02.webp", alt: "Dim bar with a backlit grid of bottle shelves under a softly lit scalloped ceiling" },
  { src: "/gallery-03.webp", alt: "Gridded light panel above a steel-clad column with two round speakers" },
  { src: "/gallery-04.webp", alt: "Stacked lightbox cubes used as signs on the corner of a weathered wall" },
  { src: "/gallery-05.webp", alt: "Curved row of dark wooden slats lit from behind, casting long shadows on the floor" },
  { src: "/gallery-06.webp", alt: "Tall rectangular wall light with a soft vertical glow" },
];

/** The collection shown on the front page. */
const FEATURED = "frontpage";

export default async function Home() {
  // The rest of the page should still load if Shopify can't be reached.
  const featured = await getCollection(FEATURED).catch(() => null);

  return (
    <PageTransition>
      <main>
        <Hero />
        <ImageSlider slides={SLIDES} />
        <About />
        {featured && featured.products.length > 0 && (
          <section aria-label="Featured" className="px-6 pt-16 pb-24 md:px-8 md:pt-32 md:pb-40">
            <div className="flex items-baseline justify-between gap-4 pl-1 text-lg leading-tight">
              <p className="text-[#ffe7c8]">Featured</p>
              <Link href={`/collections/${featured.handle}`} className="underline underline-offset-4">
                See all
              </Link>
            </div>
            <ProductGrid products={featured.products} row />
          </section>
        )}
      </main>
    </PageTransition>
  );
}
