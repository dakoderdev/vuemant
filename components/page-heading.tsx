import { ViewTransition } from "react";
import { HeadingGlass } from "@/components/fluted-glass/fluted-glass-canvas";

/** Page title on lit glass that reaches up behind the header, and an optional line below it. Spans the page. */
export function PageHeading({ title, description }: { title: string; description?: string }) {
  return (
    <>
      {/* Shared by every page, so the glass holds still while the titles crossfade. */}
      <ViewTransition name="page-heading" share="heading" default="none">
        <div className="relative isolate flow-root overflow-hidden bg-[#b5763c] px-6 pt-32 pb-2 text-off-black md:px-8 md:pt-40">
          {/* The glass is drawn at the hero's height and cropped, because its shape depends on its height. */}
          <div className="absolute inset-x-0 top-0 -z-10 h-svh">
            <HeadingGlass />
          </div>
          <h1 className="pl-1 text-4xl leading-[1.05] tracking-tighter text-balance lg:text-6xl">{title}</h1>
        </div>
      </ViewTransition>
      {description && (
        <p className="mx-6 mt-6 max-w-prose pl-1 text-lg leading-snug text-pretty text-white/80 md:mx-8">{description}</p>
      )}
    </>
  );
}
