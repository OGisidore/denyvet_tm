/*
 * Pure scroll maths, kept free of React and of the DOM so it can be tested
 * on its own. The hook in use-scroll-progress.ts is a thin wrapper.
 */

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/*
 * Where the six phases cut the journey. Derived from one list of cut points
 * rather than written as pairs, so phases cannot drift apart and leave a gap.
 * These are to taste: see "ce qui reste au constructeur" in the spec.
 */
const CUTS = [0, 0.1, 0.38, 0.46, 0.7, 0.78, 1];

export type PhaseBounds = { from: number; to: number };

export const PHASES: PhaseBounds[] = CUTS.slice(0, -1).map((from, i) => ({
  from,
  to: CUTS[i + 1],
}));

export const PHASE = {
  cut: 0,
  trunk: 1,
  junction: 2,
  right: 3,
  signal: 4,
  onward: 5,
} as const;

/**
 * Journey progress, 0 to 1, from the pinned container's position.
 *
 * `top` is the container's `getBoundingClientRect().top`, which goes negative
 * as the page scrolls. Travel is the container's height minus one viewport:
 * that is the distance over which a sticky child stays stuck.
 */
export function progressFromRect(
  top: number,
  scrollHeight: number,
  viewportHeight: number,
) {
  const travel = scrollHeight - viewportHeight;
  if (travel <= 0) return 0;
  return clamp(-top / travel, 0, 1);
}

/** Which phase a progress value falls in, and how far through it. */
export function phaseAt(progress: number): { phase: number; local: number } {
  const p = clamp(progress, 0, 1);
  const last = PHASES.length - 1;
  for (let i = 0; i < PHASES.length; i++) {
    const { from, to } = PHASES[i];
    if (p < to || i === last) {
      const span = to - from;
      return { phase: i, local: span === 0 ? 0 : clamp((p - from) / span, 0, 1) };
    }
  }
  return { phase: last, local: 1 };
}
