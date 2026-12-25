"use client";

import { useEffect, type RefObject } from "react";

type Theme = "dark" | "light";

/*
 * Keeps a fixed overlay in step with whatever it is sitting on.
 *
 * It asks the page rather than keeping a list: one hit test a frame, just
 * below the overlay's own bottom edge, then the nearest ancestor that
 * declares a theme. Sections can be added, reordered or removed and the
 * overlay follows without anyone having to remember to update a table of
 * offsets.
 *
 * The overlay is made untouchable for the length of the test, or it would
 * answer with itself.
 */
export function useThemeUnder(
  ref: RefObject<HTMLElement | null>,
  { fallback = "dark" as Theme, force }: { fallback?: Theme; force?: Theme } = {},
) {
  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (force) {
      node.dataset.theme = force;
      return;
    }

    let frame = 0;
    let last: Theme | null = null;

    const sample = () => {
      const rect = node.getBoundingClientRect();
      const y = rect.bottom + 1;
      if (y < 0 || y > window.innerHeight) return;

      const kept = node.style.pointerEvents;
      node.style.pointerEvents = "none";
      const hit = document.elementFromPoint(rect.left + rect.width / 2, y);
      node.style.pointerEvents = kept;

      const found = hit?.closest("[data-theme]")?.getAttribute("data-theme");
      const theme: Theme = found === "light" || found === "dark" ? found : fallback;
      if (theme === last) return;
      last = theme;
      node.dataset.theme = theme;
    };

    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        sample();
      });
    };

    sample();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ref, fallback, force]);
}
