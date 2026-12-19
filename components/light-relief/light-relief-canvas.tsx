"use client";

import { useEffect, useRef } from "react";
import { startLightRelief } from "./renderer";

/** Decorative scene that fills its positioned parent. Without WebGL2 it stays empty. */
export function LightReliefCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    try {
      return startLightRelief(canvasRef.current);
    } catch (error) {
      console.error("Light relief scene failed to start", error);
    }
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 block h-full w-full" />;
}
