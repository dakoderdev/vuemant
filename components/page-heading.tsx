import { FlutedGlassCanvas } from "@/components/fluted-glass/fluted-glass-canvas";

/** Page title on lit glass that reaches up behind the header, and an optional line below it. Spans the page. */
export function PageHeading({ title, description }: { title: string; description?: string }) {
  // Trims the space the font keeps under its letters, so they stand just above the edge of the glass.
  // Titles with letters that reach below the line need that space.
  const trim = /[gjpqyQ,;]/.test(title) ? "" : "mb-[-0.17em]";
  return (
    <>
      <div className="relative isolate flow-root overflow-hidden bg-[#b5763c] px-6 pt-32 pb-2 text-off-black md:px-8 md:pt-40">
        {/* The glass is drawn at the hero's height and cropped, because its shape depends on its height. */}
        <div className="absolute inset-x-0 top-0 -z-10 h-svh">
          <FlutedGlassCanvas scene="heading" />
        </div>
        <h1 className={`pl-1 text-4xl leading-[1.05] tracking-tighter text-balance lg:text-6xl ${trim}`}>{title}</h1>
      </div>
      {description && (
        <p className="mx-6 mt-6 max-w-prose pl-1 text-lg leading-snug text-pretty text-white/80 md:mx-8">{description}</p>
      )}
    </>
  );
}
