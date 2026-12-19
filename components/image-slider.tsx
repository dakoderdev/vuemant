"use client";

import Image from "next/image";
import { useEffect, useRef, type PointerEvent } from "react";

type Slide = { src: string; alt: string };

/** Time constant in ms, matching the page's Lenis lerp of 0.1. */
const GLIDE = 167;

/** Horizontal slider. Wheel, drag and arrows ease like the page scroll; touch is native. */
export function ImageSlider({ slides }: { slides: Slide[] }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const motion = useRef({ position: 0, target: 0, frame: 0 });
  const drag = useRef<{ x: number; left: number; lastX: number; time: number; speed: number } | null>(null);

  function stop() {
    cancelAnimationFrame(motion.current.frame);
    motion.current.frame = 0;
  }

  /** Where the row is heading: its target while gliding, otherwise where it rests. */
  function heading() {
    return motion.current.frame ? motion.current.target : (trackRef.current?.scrollLeft ?? 0);
  }

  function glideTo(left: number) {
    const track = trackRef.current;
    if (!track) return;
    const state = motion.current;
    state.target = Math.max(0, Math.min(left, track.scrollWidth - track.clientWidth));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stop();
      track.scrollLeft = state.target;
      return;
    }
    if (state.frame) return;
    state.position = track.scrollLeft;
    let last = performance.now();
    function tick(now: number) {
      state.position += (state.target - state.position) * (1 - Math.exp(-Math.max(0, now - last) / GLIDE));
      last = now;
      const done = Math.abs(state.target - state.position) < 0.5;
      track!.scrollLeft = done ? state.target : state.position;
      state.frame = done ? 0 : requestAnimationFrame(tick);
    }
    state.frame = requestAnimationFrame(tick);
  }

  function step(direction: 1 | -1) {
    const [first, second] = (trackRef.current?.children ?? []) as HTMLElement[];
    if (!first) return;
    const width = second ? second.offsetLeft - first.offsetLeft : first.offsetWidth;
    glideTo(heading() + direction * width);
  }

  // Touch scrolls natively; a mouse needs dragging built in.
  function startDrag(event: PointerEvent<HTMLUListElement>) {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    stop();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      x: event.clientX,
      left: event.currentTarget.scrollLeft,
      lastX: event.clientX,
      time: event.timeStamp,
      speed: 0,
    };
  }

  function moveDrag(event: PointerEvent<HTMLUListElement>) {
    const current = drag.current;
    if (!current) return;
    event.currentTarget.scrollLeft = current.left - (event.clientX - current.x);
    current.speed = (current.lastX - event.clientX) / Math.max(1, event.timeStamp - current.time);
    current.lastX = event.clientX;
    current.time = event.timeStamp;
  }

  function endDrag(event: PointerEvent<HTMLUListElement>) {
    const current = drag.current;
    if (!current) return;
    drag.current = null;
    // A flick carries on; holding still before letting go does not.
    const speed = event.timeStamp - current.time > 80 ? 0 : current.speed;
    glideTo(event.currentTarget.scrollLeft + speed * GLIDE);
  }

  // The wheel moves the row. At either end the page scrolls on.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    function onWheel(event: WheelEvent) {
      if (!track || event.ctrlKey) return;
      const vertical = Math.abs(event.deltaY) > Math.abs(event.deltaX);
      const delta = (vertical ? event.deltaY : event.deltaX) * (event.deltaMode === 1 ? 40 : 1);
      if (vertical) {
        const rect = track.getBoundingClientRect();
        const visible = Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
        if (visible < Math.min(rect.height, window.innerHeight) * 0.9) return;
      }
      const from = heading();
      const end = track.scrollWidth - track.clientWidth;
      if (delta > 0 ? from >= end - 1 : from <= 1) return;
      event.preventDefault();
      // Keeps the smooth page scroll from also reacting.
      event.stopPropagation();
      glideTo(from + delta);
    }

    track.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      track.removeEventListener("wheel", onWheel);
      stop();
    };
  }, []);

  return (
    <section aria-label="Gallery" data-theme="dark" className="relative bg-black py-8">
      <ul
        ref={trackRef}
        data-lenis-prevent-horizontal
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className="flex gap-8 overflow-x-auto overscroll-x-contain px-8 cursor-grab select-none active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
  );
}
