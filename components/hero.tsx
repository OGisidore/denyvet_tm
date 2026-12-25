import type { CSSProperties } from "react";

import { HeroScene } from "@/components/hero-scene";
import { SplitText } from "@/lib/animation";
import { LogoMark } from "./brands/brand";

/* Placeholder: remplace par les secteurs ou produits réels de Denyvet. */
const sectors = ["TECH", "RETAIL", "MÉDIA", "SANTÉ", "MOBILITÉ", "ÉNERGIE", "FINANCE", "ÉDUCATION"];

function ArrowPill({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <rect
        x="0.5"
        y="0.5"
        width="23"
        height="23"
        rx="10.5"
        fill="currentColor"
        fillOpacity="0.06"
        stroke="currentColor"
        strokeOpacity="0.22"
      />
      <path
        d="M7 12h10M12.4 7.4 17 12l-4.6 4.6"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Sparkle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" fill="none" aria-hidden="true" className={className}>
      <path
        d="M6 1.5v9M2.1 3.75l7.8 4.5M9.9 3.75l-7.8 4.5"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* One half of the marquee. Both halves are identical so the track can move
 * exactly -50% without a seam; the gap lives here, never on the track. */
function TickerRow({ duplicate }: { duplicate?: boolean }) {
  return (
    <div className="flex shrink-0 gap-1.5 pr-1.5" aria-hidden={duplicate || undefined}>
      {sectors.map((sector, index) => (
        <span
          key={sector}
          style={{ "--item-index": index } as CSSProperties}
          className="anim-pop grid h-[22px] shrink-0 place-items-center rounded-full bg-white/[0.04] px-2.5 text-[11px] tracking-[0.08em] text-white/55 uppercase"
        >
          {sector}
        </span>
      ))}
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative flex min-h-dvh flex-col justify-between overflow-hidden pt-28 pb-10 sm:pt-32">
      {/* A vast, tilted, blurred ring. Sits behind everything and is the only
          thing in the hero that is purely decorative. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-[calc(50%+2.9vw)] left-[calc(50%+0.65vw)] h-[76.2vw] w-[103.9vw] -translate-x-1/2 -translate-y-1/2 rotate-[31deg] rounded-[50%] border-[2.6vw] border-white/[0.07] blur-[3.4vw]" />
      </div>

      {/* Depth follows the vertical axis of the plate. Pass depthSrc only if
          you produce a real depth map; it then overrides that. */}
      <HeroScene
        src="/hero/highway.jpg"
        className="pointer-events-none absolute inset-0 z-0"
      />

      {/* Keeps the copy legible over the plate. It sits left on wide screens
          and on top on narrow ones, so the scrim turns with it. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-neutral-950 via-neutral-950/80 via-45% to-transparent sm:hidden"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] hidden bg-gradient-to-r from-neutral-950 via-neutral-950/55 via-40% to-transparent sm:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-1/3 bg-gradient-to-t from-neutral-950 to-transparent"
      />
      {/* Settles the plate under the header. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-28 bg-gradient-to-b from-neutral-950/85 to-transparent"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1600px] items-end justify-between gap-10 px-5 sm:px-8">
        <div className="w-full max-w-[27rem]">
          <div className="anim-marquee h-[22px] w-full">
            <div className="anim-marquee-track">
              <TickerRow />
              <TickerRow duplicate />
            </div>
          </div>

          <h1
            style={{ "--intro-delay": "0.15s" } as CSSProperties}
            className="anim-intro mt-7 text-[clamp(1.5rem,1.05rem+1.8vw,2.25rem)] leading-[1.1] tracking-[-0.04em] text-white"
          >
            Plusieurs produits. Une même exigence.
          </h1>

          <p
            style={{ "--intro-delay": "0.3s" } as CSSProperties}
            className="anim-intro mt-6 max-w-[24rem] text-[clamp(1rem,0.95rem+0.2vw,1.125rem)] leading-[1.45] text-white/55"
          >
            Denyvet conçoit, lance et opère des marques faites pour durer.
          </p>

          <p
            style={{ "--intro-delay": "0.4s" } as CSSProperties}
            className="anim-intro mt-6 flex items-center gap-2.5 text-[13px] text-white/40"
          >
            <span className="grid size-[22px] shrink-0 place-items-center rounded-full bg-white/[0.04] text-white/60">
              <Sparkle className="size-3" />
            </span>
            Visuels à titre indicatif
          </p>
        </div>

        <a
          href="/solutions"
          style={{ "--intro-delay": "0.5s" } as CSSProperties}
          className="anim-roll-trigger anim-intro hidden h-[84px] shrink-0 items-center rounded-[41px] border border-white/15 bg-white/5 px-[34px] text-white backdrop-blur-sm transition-colors hover:border-white/35 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex"
        >
          <span className="anim-icon-swap" data-slot="hover">
            <span className="pr-2.5">
              <ArrowPill className="size-6" />
            </span>
          </span>
          <SplitText roll className="anim-roll">
            Nos produits
          </SplitText>
          <span className="anim-icon-swap" data-slot="rest">
            <span className="pl-2.5">
              <ArrowPill className="size-6" />
            </span>
          </span>
        </a>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1600px] px-5 sm:px-8">
        <p
          style={{ "--intro-delay": "0.55s" } as CSSProperties}
          className="anim-intro-chars pb-[0.08em] text-[clamp(3.25rem,1.6rem+7.2vw,8.75rem)] leading-none tracking-[-0.06em] text-white"
        >
          {/* <SplitText shuffle> */}
          <LogoMark className="h-auto w-full max-w-2xl" />
{/* </SplitText> */}
        </p>
      </div>
    </section>
  );
}
