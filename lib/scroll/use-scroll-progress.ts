"use client";

import { type RefObject, useCallback } from "react";

import { progressFromRect } from "./progress";

/**
 * Returns a reader for the pinned container's journey progress.
 *
 * Deliberately not React state: the scene reads this inside its own
 * requestAnimationFrame loop, so putting progress in state would re-render
 * the tree sixty times a second for nothing.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>) {
  return useCallback(() => {
    const element = ref.current;
    if (!element) return 0;
    const rect = element.getBoundingClientRect();
    return progressFromRect(rect.top, rect.height, window.innerHeight);
  }, [ref]);
}
