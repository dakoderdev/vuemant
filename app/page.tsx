import { About } from "@/components/about";
import { Hero } from "@/components/hero";
import { ImageSlider } from "@/components/image-slider";

const SLIDES = [
  { src: "/gallery-01.webp", alt: "Pendant light of folded mesh panels with wooden bars, glowing warm from below" },
  { src: "/gallery-02.webp", alt: "Dim bar with a backlit grid of bottle shelves under a softly lit scalloped ceiling" },
  { src: "/gallery-03.webp", alt: "Gridded light panel above a steel-clad column with two round speakers" },
  { src: "/gallery-04.webp", alt: "Stacked lightbox cubes used as signs on the corner of a weathered wall" },
  { src: "/gallery-05.webp", alt: "Curved row of dark wooden slats lit from behind, casting long shadows on the floor" },
  { src: "/gallery-06.webp", alt: "Tall rectangular wall light with a soft vertical glow" },
];

export default function Home() {
  return (
    <main>
      <Hero />
      <ImageSlider slides={SLIDES} />
      <About />
    </main>
  );
}
