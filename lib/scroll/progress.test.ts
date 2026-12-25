import { describe, expect, test } from "vitest";

import { PHASES, phaseAt, progressFromRect } from "./progress";

describe("progressFromRect", () => {
  /* A tall container holds a viewport-tall sticky child. Travel is the
   * container's height minus one viewport. */
  test("is 0 while the container's top is still at or below the viewport top", () => {
    expect(progressFromRect(0, 3000, 1000)).toBe(0);
    expect(progressFromRect(500, 3000, 1000)).toBe(0);
  });

  test("is 1 once the container's bottom reaches the viewport bottom", () => {
    expect(progressFromRect(-2000, 3000, 1000)).toBe(1);
    expect(progressFromRect(-9999, 3000, 1000)).toBe(1);
  });

  test("is halfway when half the travel is done", () => {
    expect(progressFromRect(-1000, 3000, 1000)).toBeCloseTo(0.5);
  });

  test("is 0 rather than NaN when the container cannot scroll", () => {
    expect(progressFromRect(0, 1000, 1000)).toBe(0);
    expect(progressFromRect(-50, 800, 1000)).toBe(0);
  });
});

describe("phaseAt", () => {
  test("clamps below 0 to the first phase at its start", () => {
    expect(phaseAt(-1)).toEqual({ phase: 0, local: 0 });
  });

  test("clamps above 1 to the last phase at its end", () => {
    expect(phaseAt(2)).toEqual({ phase: PHASES.length - 1, local: 1 });
  });

  test("puts each phase's start at local 0 of that phase", () => {
    PHASES.forEach((bounds, i) => {
      expect(phaseAt(bounds.from)).toEqual({ phase: i, local: 0 });
    });
  });

  test("puts a phase's midpoint at local 0.5", () => {
    PHASES.forEach((bounds, i) => {
      const middle = (bounds.from + bounds.to) / 2;
      const got = phaseAt(middle);
      expect(got.phase).toBe(i);
      expect(got.local).toBeCloseTo(0.5);
    });
  });

  test("covers 0 to 1 with no gap between phases", () => {
    expect(PHASES[0].from).toBe(0);
    expect(PHASES[PHASES.length - 1].to).toBe(1);
    PHASES.slice(1).forEach((bounds, i) => {
      expect(bounds.from).toBe(PHASES[i].to);
    });
  });
});
