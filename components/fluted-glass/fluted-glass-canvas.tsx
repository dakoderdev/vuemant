"use client";

import { useEffect, useRef } from "react";
import { startFlutedGlass, type Scene } from "./renderer";

/** Decorative background that fills its positioned parent. Without WebGL2 the parent's background shows. */
export function FlutedGlassCanvas({ scene = "hero" }: { scene?: Scene }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    try {
      return startFlutedGlass(canvasRef.current, scene);
    } catch (error) {
      console.error("Fluted glass background failed to start", error);
    }
  }, [scene]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 block h-full w-full"
    />
  );
}
