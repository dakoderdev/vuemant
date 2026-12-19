import { About } from "@/components/about";
import { Hero } from "@/components/hero";
import { ImageSlider } from "@/components/image-slider";

const SLIDES = [
  "/Le_Bivouac_Atelier.webp",
  "/image2.jpg",
  "/image3.jpg",
  "/image4.jpg",
  "/image5.jpg",
  "/image6.jpg",
].map((src) => ({ src, alt: "Le Bivouac Atelier" }));

export default function Home() {
  return (
    <main>
      <Hero />
      <ImageSlider slides={SLIDES} />
      <About />
    </main>
  );
}
