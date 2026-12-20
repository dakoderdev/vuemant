import { ViewTransition, type ReactNode } from "react";

/** Fades a page out and the next one in. Goes in each page, because layouts stay mounted between them. */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      {children}
    </ViewTransition>
  );
}
