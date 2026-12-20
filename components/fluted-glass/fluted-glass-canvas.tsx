"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { startFlutedGlass } from "./renderer";

const CANVAS_CLASS =
  "pointer-events-none absolute inset-0 -z-10 block h-full w-full opacity-0 transition-opacity duration-500 data-drawn:opacity-100";

const SEEN_KEY = "fluted-glass-seen";
let seenBefore: boolean | undefined;

/** Whether this browser has shown the glass before, so its files are likely cached. */
function hasSeenGlass() {
  if (seenBefore === undefined) {
    try {
      seenBefore = localStorage.getItem(SEEN_KEY) !== null;
      localStorage.setItem(SEEN_KEY, "1");
    } catch {
      seenBefore = false;
    }
  }
  const seen = seenBefore;
  seenBefore = true;
  return seen;
}

/** Animated decorative background that fills its positioned parent. Without WebGL2 the parent's background shows. */
export function FlutedGlassCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    if (hasSeenGlass()) canvasRef.current.style.transitionDuration = "400ms";
    try {
      return startFlutedGlass(canvasRef.current, "hero");
    } catch (error) {
      console.error("Fluted glass background failed to start", error);
    }
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={CANVAS_CLASS} />;
}

let headingCanvas: HTMLCanvasElement | undefined;

/** The one canvas every page heading shares. Made on first use, and again if the browser dropped its GPU context. */
function getHeadingCanvas() {
  if (headingCanvas && !headingCanvas.getContext("webgl2")?.isContextLost()) return headingCanvas;
  const canvas = document.createElement("canvas");
  canvas.className = CANVAS_CLASS;
  canvas.setAttribute("aria-hidden", "true");
  if (hasSeenGlass()) canvas.style.transitionDuration = "400ms";
  headingCanvas = canvas;
  try {
    startFlutedGlass(canvas, "heading");
  } catch (error) {
    console.error("Fluted glass background failed to start", error);
  }
  return canvas;
}

/** Still glass for page headings. Its canvas moves from page to page already drawn, so it doesn't reload. */
export function HeadingGlass() {
  const hostRef = useRef<HTMLDivElement>(null);

  // Before paint, so the glass is never missing for a frame.
  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const canvas = getHeadingCanvas();
    host.append(canvas);
    return () => {
      if (canvas.parentNode === host) canvas.remove();
    };
  }, []);

  return <div ref={hostRef} className="contents" />;
}
