import { LightReliefCanvas } from "@/components/light-relief/light-relief-canvas";

/** Shares the hero's grid: everything hangs from the halfway line on desktop. */
export function About() {
  return (
    <section
      id="about"
      data-theme="dark"
      aria-labelledby="about-heading"
      className="px-6 py-24 md:grid md:grid-cols-2 md:px-0 md:py-40"
    >
      <div className="relative md:-my-40">
        <h2 id="about-heading" className="relative z-1 pl-1 text-lg text-[#ffe7c8] leading-tight md:pt-40 md:pl-8">
          About us
        </h2>
        <div className="relative -mx-6 aspect-square md:absolute md:inset-x-0 md:top-1/4 md:bottom-0 md:mx-0 md:aspect-auto">
          <LightReliefCanvas />
        </div>
      </div>
      <div className="mt-8 pl-1 md:mt-0 md:pr-8">
        <p className="text-glow max-w-[16ch] pb-1 text-4xl leading-[1.05] tracking-tighter text-balance lg:text-6xl">
          We make lighting that transforms the place it inhabits.
        </p>
        <div className="mt-16 grid max-w-2xl gap-6 text-lg leading-snug text-pretty text-white/80 md:mt-32 lg:grid-cols-2 lg:gap-8">
          <p>We&apos;re a 3 person team, all originating from Gstaad. We're <strong className="font-medium">ETH Zürich</strong> alumni turned best friends and coworkers.</p>
          <p>
            We&apos;ve been making lighting solutions since 2008, inspired by
            modernist &apos;70s architecture.
          </p>
        </div>
      </div>
    </section>
  );
}
