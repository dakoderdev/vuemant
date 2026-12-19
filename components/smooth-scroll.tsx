"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

/** Weighted page scrolling. Stays native for visitors who prefer reduced motion. */
export function SmoothScroll() {
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | undefined;

    function update() {
      lenis?.destroy();
      lenis = reducedMotion.matches
        ? undefined
        : new Lenis({
            autoRaf: true,
            anchors: true,
            lerp: 0.1, // lower glides longer, higher feels snappier
          });
    }

    update();
    reducedMotion.addEventListener("change", update);
    return () => {
      reducedMotion.removeEventListener("change", update);
      lenis?.destroy();
    };
  }, []);

  return null;
}
