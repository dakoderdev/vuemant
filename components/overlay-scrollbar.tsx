"use client";

import { OverlayScrollbars } from "overlayscrollbars";
import "overlayscrollbars/overlayscrollbars.css";
import { useEffect } from "react";

/** See-through page scrollbar that floats over the layout and hides when idle. */
export function OverlayScrollbar() {
  useEffect(() => {
    const instance = OverlayScrollbars(document.body, {
      scrollbars: {
        theme: "os-theme-Vuement",
        autoHide: "scroll",
        autoHideDelay: 800,
        clickScroll: true,
      },
    });
    return () => instance?.destroy();
  }, []);

  return null;
}
