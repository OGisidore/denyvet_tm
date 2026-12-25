"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

import { PhoneMock } from "@/components/phone-mock";
import { RoadScene } from "@/components/road-scene";
import { Takeoff } from "@/components/takeoff";
import { TextReveal } from "@/lib/animation";
import { PHASE, phaseAt } from "@/lib/scroll/progress";
import { cardShape, closeAt, STEP_OUTRO_AT } from "@/lib/scroll/steps";
import { useScrollProgress } from "@/lib/scroll/use-scroll-progress";

/* Placeholder: the owner writes the final copy. These say what each product
 * does, in his own words from the brief, so the layout can be judged. */
const stops = [
  {
    phase: PHASE.trunk,
    step: "Étape 01",
    short: "01",
    title: "Tenir ses habitudes, un jour après l'autre.",
    body: "L'application mobile qui organise le quotidien et installe les habitudes qui durent. C'est la route que l'on refait chaque jour.",
    screen: "habits",
  },
  {
    phase: PHASE.right,
    step: "Étape 02",
    short: "02",
    title: "La productivité, sans la charge de relancer.",
    body: "Un outil de gestion de tâches gratuit, où l'IA porte la communication et les relances à votre place.",
    screen: "tasks",
  },
  {
    phase: PHASE.onward,
    step: "Étape 03",
    short: "03",
    title: "Réviser ensemble, et être payé pour aider.",
    body: "Des sessions de révision en direct où l'on peut appeler à l'aide sans attendre. Chaque aide apportée rapporte des points monétisables.",
    screen: "study",
  },
];

/* The step list slides so the stop you are on always lands in the same
 * place; the ones behind you ride up out of the frame. One chip height plus
 * the gap is how far it moves per step. */
const SLOT = "2.5rem";

function clamp01(value: number) {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

/* Placeholder: point these at the real listings once the apps are published. */
function Download({ label, store }: { label: string; store: string }) {
  return (
    <a
      href="#"
      className="group flex items-center gap-2.5 rounded-full border border-ink/20 bg-ink/[0.06] py-2 pr-4 pl-3 transition-colors hover:border-ink/40 hover:bg-ink/10"
    >
      <svg viewBox="0 0 16 16" className="size-4 shrink-0 fill-none stroke-ink/70 stroke-[1.4]" aria-hidden="true">
        <path d="M8 2v8m0 0 3-3m-3 3L5 7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M2.5 11v1.5A1.5 1.5 0 0 0 4 14h8a1.5 1.5 0 0 0 1.5-1.5V11" strokeLinecap="round" />
      </svg>
      <span className="text-left leading-tight">
        <span className="block text-[0.6rem] text-ink/45">{label}</span>
        <span className="block text-[0.8rem] text-ink/90">{store}</span>
      </span>
    </a>
  );
}

export function Journey() {
  const containerRef = useRef<HTMLDivElement>(null);
  const roadRef = useRef<HTMLDivElement>(null);
  const paneRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const outroRef = useRef<HTMLDivElement>(null);
  const readProgress = useScrollProgress(containerRef);
  const [phase, setPhase] = useState<number>(PHASE.cut);

  /* Phase changes six times over the whole journey, so driving it through
   * state costs six renders. Everything that moves every frame — the match
   * cut, the chip fill, the card closing — is written straight to style
   * here and never goes through React at all. */
  useEffect(() => {
    let raf = 0;
    let current = -1;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const progress = readProgress();
      const { phase: next, local } = phaseAt(progress);

      /* The match cut. The road rises over the photograph, which is still
       * pinned underneath. The rails are lit from the first frame, and they
       * are the brightest thing in the scene, so they are what the eye picks
       * up first — landing where the photograph's light trails were. */
      const road = roadRef.current;
      if (road) road.style.opacity = String(next === PHASE.cut ? local : 1);

      const last = next === PHASE.onward;
      /* How far the last stop has run: the frame empties first, then the
       * drive closes into a card and hands the page over. */
      const clear = last ? clamp01((local - STEP_OUTRO_AT) / 0.12) : 0;
      const close = last ? closeAt(local) : 0;

      const inner = innerRef.current;
      if (inner) {
        inner.style.opacity = String(1 - clear);
        inner.style.filter = clear > 0 ? `blur(${clear * 0.5}rem)` : "";
        inner.style.visibility = clear >= 1 ? "hidden" : "";
        inner.style.setProperty("--step-progress", String(local));
      }

      const outro = outroRef.current;
      if (outro) {
        outro.style.opacity = String(clear);
        outro.style.visibility = clear > 0 ? "visible" : "hidden";
        outro.style.transform = `translateY(${(1 - clear) * 1.5}rem)`;
      }

      /* The drive closes like a card rather than cutting to black: the frame
       * is clipped in from the sides and the bottom and its lower corners
       * round off, so the page underneath arrives around it. Clipping rather
       * than resizing keeps the canvas at one size — no relayout, and the
       * scene inside holds its framing exactly as the reference does. */
      const pane = paneRef.current;
      const backdrop = backdropRef.current;
      if (pane) {
        if (close <= 0) {
          pane.style.clipPath = "";
        } else {
          const { side, bottom, radius } = cardShape(
            close,
            window.innerWidth,
            window.innerHeight,
          );
          pane.style.clipPath = `inset(0px ${side}px ${bottom}px ${side}px round 0px 0px ${radius}px ${radius}px)`;
        }
      }
      if (backdrop) backdrop.style.opacity = String(close > 0 ? 1 : 0);

      if (next !== current) {
        current = next;
        setPhase(next);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [readProgress]);

  /* Always one stop in hand: the junction and the signal are the road moving
   * between two products, not a gap in what is being said. */
  let index = 0;
  for (let i = 0; i < stops.length; i++) if (phase >= stops[i].phase) index = i;

  return (
    <div ref={containerRef} className="relative h-[600vh]">
      <div className="sticky top-0 h-dvh">
        {/* The page the card closes onto. Opaque, so the pinned photograph
            behind the whole journey never shows through the margins. */}
        <div
          aria-hidden="true"
          ref={backdropRef}
          data-theme="light"
          className="absolute inset-0 opacity-0"
        />

        <div ref={paneRef} className="absolute inset-0">
          {/* Opaque, so once the road is fully up the pinned photograph behind
              it is covered rather than ghosting through the scrims. */}
          <div ref={roadRef} className="absolute inset-0 bg-[#0a0a0a] opacity-0">
            <RoadScene
              progress={readProgress}
              className="pointer-events-none absolute inset-0 z-0"
            />

            {/* Settles the road under the header and over the next section. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-[#0a0a0a]/85 via-transparent to-[#0a0a0a]/90"
            />
            {/* The copy sits bottom-left and a glowing rail will cross it sooner
                or later, wherever the camera is. This keeps it readable. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/55 via-35% to-transparent"
            />
          </div>

          {/* Everything the drive is saying. It leaves together, before the
              card closes, so the last thing in the frame is the road. */}
          <div ref={innerRef} data-theme="dark" data-theme-overlay="" className="absolute inset-0">
            {/* The phone rides opposite the copy, so neither sits on the other.
                Hidden on small screens, where the road and the words need the
                whole frame between them. */}
            <div className="pointer-events-none absolute inset-y-0 right-[4vw] z-10 hidden items-center lg:flex xl:right-[8vw]">
              <div className="grid">
                {stops.map((stop, i) => (
                  <div
                    key={stop.phase}
                    data-active={index === i}
                    className="invisible [grid-area:1/1] translate-y-3 opacity-0 transition-[opacity,transform,visibility] duration-500 ease-[var(--ease-custom)] data-[active=true]:visible data-[active=true]:translate-y-0 data-[active=true]:opacity-100"
                  >
                    <PhoneMock screen={stop.screen} />
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 mx-auto flex h-full max-w-[1600px] flex-col justify-end px-5 pt-24 pb-8 sm:px-8 sm:pt-0 sm:pb-32">
              {/* Narrow screens put the copy at the top and the steps along
                  the bottom edge, the way the reference does: the road keeps
                  the middle of the frame, which is the only part of it worth
                  looking at on a phone. */}
              <div className="flex h-full flex-col-reverse justify-between gap-6 sm:h-auto sm:flex-row sm:items-start sm:justify-start sm:gap-8">
                {/* The stop you are on holds one place; the ones behind you
                    ride up above it. Three products taken in order along one
                    road — a sequence, so it is numbered like one. */}
                <div className="shrink-0 sm:relative sm:h-[3.25rem] sm:w-[5.25rem]">
                  <ol
                    style={{ "--active-step": index } as CSSProperties}
                    className={`flex items-center gap-2 transition-transform duration-[var(--duration-medium)] ease-[var(--ease-custom)] sm:absolute sm:top-0 sm:left-0 sm:grid sm:justify-items-start sm:[transform:translateY(calc(var(--active-step)*-${SLOT}))]`}
                  >
                    {stops.map((stop, i) => {
                      const active = index === i;
                      return (
                        <li key={stop.phase} className="contents">
                          <span
                            aria-current={active ? "step" : undefined}
                            data-active={active}
                            className="relative isolate flex h-6 items-center justify-center overflow-hidden rounded-full px-3 text-[0.75rem] whitespace-nowrap text-ink/40 backdrop-blur-[3px] transition-[height,padding,color,background-color] duration-[var(--duration-medium)] ease-[var(--ease-custom)] data-[active=true]:h-9 data-[active=true]:bg-ink/[0.08] data-[active=true]:px-4 data-[active=true]:text-ink sm:h-8 sm:px-4 sm:text-[0.8rem] sm:data-[active=true]:h-[3.25rem] sm:data-[active=true]:px-6"
                          >
                            {/* How far through this stop the road is. */}
                            <span
                              aria-hidden="true"
                              className="absolute inset-0 -z-10 origin-left bg-ink/10 opacity-0 data-[active=true]:opacity-100"
                              data-active={active}
                              style={{ transform: "scaleX(var(--step-progress, 0))" }}
                            />
                            {active ? stop.step : stop.short}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                </div>

                <div className="grid sm:max-w-[34rem] sm:flex-1">
                  {stops.map((stop, i) => {
                    const active = index === i;
                    return (
                      <section
                        key={stop.phase}
                        data-active={active}
                        aria-hidden={!active}
                        className="invisible [grid-area:1/1] opacity-0 blur-[4px] transition-[opacity,visibility,filter] duration-300 ease-[var(--ease-custom)] data-[active=true]:visible data-[active=true]:opacity-100 data-[active=true]:blur-none"
                      >
                        {/* Keyed on whether it is the live stop: becoming the
                            live one remounts it, and the line arrives again. */}
                        <TextReveal
                          key={String(active)}
                          as="h2"
                          by="chars"
                          immediate
                          className="block text-[clamp(1.6rem,1.1rem+2.1vw,2.6rem)] leading-[1.08] tracking-[-0.03em] text-ink"
                        >
                          {stop.title}
                        </TextReveal>
                        <TextReveal
                          key={`body-${active}`}
                          as="p"
                          immediate
                          delay={0.12}
                          className="mt-4 block max-w-[30rem] text-[clamp(0.95rem,0.9rem+0.2vw,1.0625rem)] leading-[1.5] text-ink/60"
                        >
                          {stop.body}
                        </TextReveal>
                        <div className="mt-6 flex flex-wrap gap-2.5">
                          <Download label="Télécharger pour" store="iOS" />
                          <Download label="Télécharger pour" store="Android" />
                        </div>
                      </section>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Where you are on the road, as ticks down the right edge. */}
            <ol
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-5 z-10 hidden -translate-y-1/2 flex-col items-end gap-3 sm:flex"
            >
              {stops.map((stop, i) => (
                <li
                  key={stop.phase}
                  data-active={i <= index}
                  className="h-px w-4 bg-ink/20 transition-[width,background-color] duration-500 data-[active=true]:w-7 data-[active=true]:bg-ink/70"
                />
              ))}
            </ol>
          </div>

          {/* The last thing the drive says, inside the card, as it closes. */}
          <div
            ref={outroRef}
            data-theme="dark"
            data-theme-overlay=""
            className="invisible absolute inset-x-0 bottom-0 z-20 px-5 pb-[4.5rem] opacity-0 transition-[opacity,transform] duration-500 ease-[var(--ease-custom)] sm:px-8"
          >
            <Takeoff />
          </div>
        </div>
      </div>
    </div>
  );
}
