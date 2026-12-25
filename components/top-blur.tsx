/*
 * A progressive blur at the top of the viewport.
 *
 * The header floats over the page with no fill of its own, so anything
 * scrolling under it would run straight through the words. Four thin
 * backdrop layers, each blurring a little more and masked to a different
 * band, blur what passes behind without drawing a visible edge — which a
 * single gradient scrim would.
 */
export function TopBlur() {
  return (
    <div aria-hidden="true" className="anim-top-blur">
      <div />
      <div />
      <div />
      <div />
    </div>
  );
}
