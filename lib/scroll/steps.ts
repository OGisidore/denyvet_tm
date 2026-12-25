/*
 * The numbers behind the end of the drive, lifted from the reference build
 * so the beat lands at the same moment and with the same shape.
 *
 * On the reference the card is closed inside a fragment shader; the insets
 * there are in UV space, which is why the side inset is a fraction of the
 * width and the bottom one a fraction of the height. Doing it in the DOM
 * means converting both back to pixels, which is all this module is.
 */

/** The last stop has to be 40% spent before the card starts to close. */
export const STEP_CLOSE_FROM = 0.4;
/** And fully closed at 60%, leaving the rest of the slice to scroll away. */
export const STEP_CLOSE_TO = 0.6;
/** The closing line appears earlier, a fifth of the way into the last stop. */
export const STEP_OUTRO_AT = 0.2;

/** Side inset, as a fraction of the viewport width. */
export const CARD_SIDE_INSET = 0.025;
/** Bottom inset, as a fraction of the height, less an aspect correction. */
export const CARD_BOTTOM_BASE = 0.05;
export const CARD_BOTTOM_ASPECT = 0.015;
/** The corner radius the reference rounds to, in rem, before its aspect term. */
export const CARD_RADIUS_REM = 1.5625;

function clamp01(value: number) {
  if (!Number.isFinite(value)) return 0;
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

/**
 * How closed the card is, from how far through the last stop we are.
 * 0 while the drive still owns the frame, 1 once it has become a card.
 */
export function closeAt(local: number) {
  return clamp01((clamp01(local) - STEP_CLOSE_FROM) / (STEP_CLOSE_TO - STEP_CLOSE_FROM));
}

/**
 * The copy leaves twice as fast as the card closes, so the frame is empty
 * before the corners land rather than crawling out behind them.
 */
export function fadeFast(close: number) {
  return Math.min(1, clamp01(close) * 2);
}

/** The card's insets and radius in pixels, for a given viewport. */
export function cardShape(close: number, width: number, height: number) {
  const t = clamp01(close);
  if (!(width > 0) || !(height > 0)) {
    return { side: 0, bottom: 0, radius: 0 };
  }

  const aspect = width / height;
  const rem = 16;

  return {
    side: t * CARD_SIDE_INSET * width,
    bottom: t * Math.max(0, CARD_BOTTOM_BASE - CARD_BOTTOM_ASPECT * aspect) * height,
    radius: t * rem * CARD_RADIUS_REM * (1.35 + (aspect - 1) * 0.5),
  };
}

/** Per-item delay for a reveal, in milliseconds. */
export function revealStagger(count: number) {
  if (!Number.isFinite(count) || count < 1) return 30;
  return Math.min(30, Math.max(8, 260 / count));
}
