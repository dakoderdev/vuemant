"use client";

import Image from "next/image";
import { useEffect, useRef, type PointerEvent } from "react";

type Slide = { src: string; alt: string };

/** How far a flick carries, in ms of the speed it was let go at. */
const GLIDE = 167;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Not yet in TypeScript's DOM types, and missing from some browsers. */
declare const ViewTimeline: (new (options: { subject: Element }) => AnimationTimeline) | undefined;

/**
 * Horizontal slider that holds the screen: once the row reaches the middle, scrolling the page moves
 * it sideways until the last image. With reduced motion it is an ordinary row that scrolls by itself.
 */
export function ImageSlider({ slides }: { slides: Slide[] }) {
  const holdRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const drag = useRef<{ x: number; y: number; time: number; speed: number } | null>(null);

  /** Moves the row by moving the page, so the two never disagree. */
  function scrollRow(by: number, behavior: ScrollBehavior) {
    const hold = holdRef.current;
    const track = trackRef.current;
    if (!hold || !track) return;
    if (reducedMotion()) {
      track.scrollBy({ left: by });
      return;
    }
    // How far along the row is comes from the page, which holds it for exactly the row's length.
    const { top, height } = hold.getBoundingClientRect();
    const end = height - (track.parentElement?.closest<HTMLElement>(".sticky")?.offsetHeight ?? height);
    const left = Math.max(0, Math.min(-top + by, end));
    window.scrollTo({ top: window.scrollY + top + left, behavior });
  }

  function step(direction: 1 | -1) {
    const [first, second] = (trackRef.current?.children ?? []) as HTMLElement[];
    if (!first) return;
    const width = second ? second.offsetLeft - first.offsetLeft : first.offsetWidth;
    scrollRow(direction * width, "smooth");
  }

  // Vertical touches scroll the page natively; sideways drags need building in.
  function startDrag(event: PointerEvent<HTMLUListElement>) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, time: event.timeStamp, speed: 0 };
  }

  function moveDrag(event: PointerEvent<HTMLUListElement>) {
    const current = drag.current;
    if (!current) return;
    const moved = current.x - event.clientX;
    // A finger going up or down is scrolling the page, which must be left alone.
    const vertical = event.pointerType === "touch" && Math.abs(event.clientY - current.y) >= Math.abs(moved);
    current.y = event.clientY;
    if (vertical || !moved) {
      current.x = event.clientX;
      current.speed = 0;
      return;
    }
    current.speed = moved / Math.max(1, event.timeStamp - current.time);
    current.x = event.clientX;
    current.time = event.timeStamp;
    scrollRow(moved, "instant");
  }

  function endDrag(event: PointerEvent<HTMLUListElement>) {
    const current = drag.current;
    if (!current) return;
    drag.current = null;
    // A flick carries on; holding still before letting go does not.
    // Neither does a touch the browser took over to scroll the page.
    if (event.type !== "pointercancel" && current.speed && event.timeStamp - current.time <= 80) scrollRow(current.speed * GLIDE, "smooth");
  }

  // Page scroll sets how far along the row is. Lenis already smooths it.
  useEffect(() => {
    const hold = holdRef.current;
    const track = trackRef.current;
    if (!hold || !track) return;

    // Phones scroll ahead of scripts, so there the browser ties the row to the scroll itself.
    const linked = typeof ViewTimeline !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
    let animations: Animation[] = [];

    function follow() {
      if (!linked && !reducedMotion()) track!.scrollLeft = -hold!.getBoundingClientRect().top;
    }

    // The page holds for as long as the row is wider than the screen.
    function measure() {
      animations.forEach((animation) => animation.cancel());
      animations = [];
      const distance = reducedMotion() ? 0 : track!.scrollWidth - track!.clientWidth;
      hold!.style.height = distance ? `calc(100svh + ${distance}px)` : "";
      if (linked && distance) {
        const timeline = new ViewTimeline!({ subject: hold! });
        animations = Array.from(track!.children, (slide) =>
          slide.animate(
            { transform: ["translateX(0)", `translateX(${-distance}px)`] },
            // "contain" is the stretch where the tall holder fills the screen.
            { timeline, fill: "both", rangeStart: "contain 0%", rangeEnd: "contain 100%" } as KeyframeAnimationOptions,
          ),
        );
      }
      follow();
    }

    // A sideways swipe on a trackpad moves the row too.
    function onWheel(event: WheelEvent) {
      if (reducedMotion() || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      scrollRow(event.deltaX, "instant");
    }

    const observer = new ResizeObserver(measure);
    observer.observe(track);
    window.addEventListener("scroll", follow, { passive: true });
    track.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      observer.disconnect();
      animations.forEach((animation) => animation.cancel());
      window.removeEventListener("scroll", follow);
      track.removeEventListener("wheel", onWheel);
    };
  }, []);

  return (
    <div ref={holdRef}>
      <div className="sticky top-0 flex h-svh flex-col justify-center bg-black pt-12 motion-reduce:static motion-reduce:h-auto motion-reduce:pt-0">
        <section aria-label="Gallery" className="relative bg-black py-8">
          <ul
            ref={trackRef}
            data-lenis-prevent-horizontal
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            className="flex touch-pan-y overscroll-y-auto! gap-8 overflow-x-hidden px-8 motion-reduce:touch-auto motion-reduce:overflow-x-auto cursor-grab select-none active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {slides.map(({ src, alt }) => (
              <li
                key={src}
                className="relative aspect-[3/4] w-[75vw] shrink-0 sm:w-[40vw] lg:w-[28vw]"
              >
                <Image
                  src={src}
                  alt={alt}
                  fill
                  draggable={false}
                  sizes="(min-width: 1024px) 28vw, (min-width: 640px) 40vw, 75vw"
                  className="object-cover"
                />
              </li>
            ))}
          </ul>

          <div className="absolute right-10 bottom-10 flex">
            {([-1, 1] as const).map((direction) => (
              <button
                key={direction}
                type="button"
                aria-label={direction < 0 ? "Previous image" : "Next image"}
                onClick={() => step(direction)}
                className="grid size-11 cursor-pointer place-items-center text-black"
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  aria-hidden="true"
                >
                  <path
                    d={
                      direction < 0
                        ? "M21 12H3M10 5l-7 7 7 7"
                        : "M3 12h18M14 5l7 7-7 7"
                    }
                  />
                </svg>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
