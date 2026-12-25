/*
 * The last thing the drive says. It sits inside the frame, not after it:
 * the road is still there behind it while it closes into a card, so the
 * invitation arrives on the same screen as the journey rather than as the
 * first line of a new section.
 *
 * Placeholder: the owner writes the final copy and the real destination.
 */
export function Takeoff() {
  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-5 rounded-[1.75rem] border border-ink/10 bg-ink/[0.06] p-5 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:rounded-[2rem] sm:p-6">
      <p className="flex items-center gap-4">
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-full bg-ink/10"
        >
          <svg viewBox="0 0 16 16" className="size-4 fill-none stroke-ink/70 stroke-[1.5]">
            <path d="M4 12 12 4M6 4h6v6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="text-[clamp(1.1rem,0.95rem+0.7vw,1.6rem)] leading-tight tracking-[-0.02em] text-ink">
          À vous de prendre la route.
        </span>
      </p>

      <a
        href="#launch"
        className="inline-flex shrink-0 items-center gap-3 self-start rounded-full bg-ink py-3 pr-4 pl-6 text-[0.95rem] text-canvas transition-opacity hover:opacity-90 sm:self-auto"
      >
        Créer un compte
        <span
          aria-hidden="true"
          className="grid size-7 place-items-center rounded-full bg-canvas/10"
        >
          <svg viewBox="0 0 16 16" className="size-3.5 fill-none stroke-canvas stroke-[1.6]">
            <path d="M4 12 12 4M6 4h6v6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </a>
    </div>
  );
}
