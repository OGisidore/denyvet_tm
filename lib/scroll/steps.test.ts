import { describe, expect, it } from "vitest";

import {
  CARD_RADIUS_REM,
  cardShape,
  closeAt,
  fadeFast,
  revealStagger,
} from "./steps";

describe("closeAt", () => {
  it("holds the card open until the last slice is 40% done", () => {
    expect(closeAt(0)).toBe(0);
    expect(closeAt(0.39)).toBe(0);
    expect(closeAt(0.4)).toBe(0);
  });

  it("closes fully by 60% of the last slice", () => {
    expect(closeAt(0.6)).toBe(1);
    expect(closeAt(0.9)).toBe(1);
  });

  it("runs linearly between the two", () => {
    expect(closeAt(0.5)).toBeCloseTo(0.5, 6);
    expect(closeAt(0.45)).toBeCloseTo(0.25, 6);
  });

  it("never leaves 0..1, whatever it is handed", () => {
    expect(closeAt(-3)).toBe(0);
    expect(closeAt(12)).toBe(1);
    expect(closeAt(Number.NaN)).toBe(0);
  });
});

describe("fadeFast", () => {
  it("empties the frame by the time the card is half closed", () => {
    expect(fadeFast(0)).toBe(0);
    expect(fadeFast(0.25)).toBeCloseTo(0.5, 6);
    expect(fadeFast(0.5)).toBe(1);
    expect(fadeFast(1)).toBe(1);
  });
});

describe("cardShape", () => {
  it("is flush with the viewport while the card is open", () => {
    const shape = cardShape(0, 1440, 900);
    expect(shape.side).toBe(0);
    expect(shape.bottom).toBe(0);
    expect(shape.radius).toBe(0);
  });

  it("insets 2.5% of the width on each side once closed", () => {
    expect(cardShape(1, 1440, 900).side).toBeCloseTo(36, 6);
    expect(cardShape(0.5, 1440, 900).side).toBeCloseTo(18, 6);
  });

  it("takes the bottom inset from the height, less an aspect term", () => {
    /* 1440x900 is 1.6:1 -> 0.05 - 0.015 * 1.6 = 0.026 of the height. */
    expect(cardShape(1, 1440, 900).bottom).toBeCloseTo(0.026 * 900, 4);
  });

  it("rounds harder on wider screens", () => {
    const wide = cardShape(1, 2560, 900).radius;
    const narrow = cardShape(1, 1200, 900).radius;
    expect(wide).toBeGreaterThan(narrow);
    /* 1440x900: 16 * 1.5625 * (1.35 + 0.6 * 0.5) = 25 * 1.65 */
    expect(cardShape(1, 1440, 900).radius).toBeCloseTo(16 * CARD_RADIUS_REM * 1.65, 4);
  });

  it("never asks for a negative box", () => {
    const shape = cardShape(1, 0, 0);
    expect(shape.side).toBe(0);
    expect(shape.bottom).toBe(0);
    expect(shape.radius).toBe(0);
  });
});

describe("revealStagger", () => {
  it("spreads 260ms across the items", () => {
    expect(revealStagger(13)).toBeCloseTo(20, 6);
  });

  it("never goes below 8ms, however many items there are", () => {
    expect(revealStagger(100)).toBe(8);
  });

  it("never goes above 30ms, however few", () => {
    expect(revealStagger(2)).toBe(30);
    expect(revealStagger(1)).toBe(30);
    expect(revealStagger(0)).toBe(30);
  });
});
