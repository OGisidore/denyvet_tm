"use client";

import { useEffect, useRef, useState } from "react";

import { PhoneMock } from "@/components/phone-mock";
import { RoadScene } from "@/components/road-scene";
import { PHASE, phaseAt } from "@/lib/scroll/progress";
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

/* Placeholder: point these at the real listings once the apps are published. */
function Download({ label, store }: { label: string; store: string }) {
  return (
    <a
      href="#"
      className="group flex items-center gap-2.5 rounded-full border border-white/20 bg-white/[0.06] py-2 pr-4 pl-3 transition-colors hover:border-white/40 hover:bg-white/10"
    >
      <svg viewBox="0 0 16 16" className="size-4 shrink-0 fill-none stroke-white/70 stroke-[1.4]" aria-hidden="true">
        <path d="M8 2v8m0 0 3-3m-3 3L5 7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M2.5 11v1.5A1.5 1.5 0 0 0 4 14h8a1.5 1.5 0 0 0 1.5-1.5V11" strokeLinecap="round" />
      </svg>
      <span className="text-left leading-tight">
        <span className="block text-[0.6rem] text-white/45">{label}</span>
        <span className="block text-[0.8rem] text-white/90">{store}</span>
      </span>
    </a>
  );
}

export function Journey() {
  const containerRef = useRef<HTMLDivElement>(null);
  const roadRef = useRef<HTMLDivElement>(null);
  const paneRef = useRef<HTMLDivElement>(null);
  const readProgress = useScrollProgress(containerRef);
  const [phase, setPhase] = useState<number>(PHASE.cut);

  /* Phase changes six times over the whole journey, so driving it through
   * state costs six renders. The scene reads progress itself, every frame,
   * without going through React at all. */
  useEffect(() => {
    let raf = 0;
    let current = -1;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const { phase: next, local } = phaseAt(readProgress());

      /* The match cut. The road rises over the photograph, which is still
       * pinned underneath. The rails are lit from the first frame, and they
       * are the brightest thing in the scene, so they are what the eye picks
       * up first — landing where the photograph's light trails were. */
      const road = roadRef.current;
      if (road) road.style.opacity = String(next === PHASE.cut ? local : 1);

      /* The drive closes like a card as the last stop ends, handing the
       * frame to what comes after it rather than cutting to black. */
      const pane = paneRef.current;
      if (pane) {
        const close = Math.min(1, Math.max(0, (readProgress() - 0.88) / 0.12));
        pane.style.transform = `scale(${1 - close * 0.08})`;
        pane.style.borderRadius = `${close * 2.5}rem`;
      }

      if (next !== current) {
        current = next;
        setPhase(next);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [readProgress]);

  const index = stops.findIndex((s) => s.phase === phase);

  return (
    <div ref={containerRef} className="relative h-[600vh]">
      <div
        ref={paneRef}
        className="sticky top-0 h-dvh overflow-hidden will-change-transform"
      >
        {/* Opaque, so once the road is fully up the pinned photograph behind it
            is covered rather than ghosting through the scrims. */}
        <div ref={roadRef} className="absolute inset-0 bg-neutral-950 opacity-0">
          <RoadScene
            progress={readProgress}
            className="pointer-events-none absolute inset-0 z-0"
          />

          {/* Settles the road under the header and over the next section. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-neutral-950/85 via-transparent to-neutral-950/90"
          />
          {/* The copy sits bottom-left and a glowing rail will cross it sooner
              or later, wherever the camera is. This keeps it readable. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-neutral-950 via-neutral-950/55 via-35% to-transparent"
          />
        </div>

        {/* The phone rides opposite the copy, so neither sits on the other.
            Hidden on small screens, where the road and the words need the
            whole frame between them. */}
        <div className="pointer-events-none absolute inset-y-0 right-[4vw] z-10 hidden items-center lg:flex xl:right-[8vw]">
          <div className="grid">
            {stops.map((stop) => (
              <div
                key={stop.phase}
                data-active={phase === stop.phase}
                className="invisible [grid-area:1/1] translate-y-3 opacity-0 transition-[opacity,transform,visibility] duration-700 ease-out data-[active=true]:visible data-[active=true]:translate-y-0 data-[active=true]:opacity-100"
              >
                <PhoneMock screen={stop.screen} />
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 mx-auto flex h-full max-w-[1600px] flex-col justify-end px-5 pb-16 sm:px-8 sm:pb-20">
          <div className="flex items-start gap-5 sm:gap-8">
            {/* The step markers stay put while the copy beside them changes:
                the stop you are at is named in full, the others are numbers.
                Three products, taken in order along one road — a sequence,
                so it is numbered like one. */}
            <ol className="flex shrink-0 flex-col gap-2 pt-1">
              {stops.map((stop) => {
                const active = phase === stop.phase;
                return (
                  <li key={stop.phase}>
                    <span
                      aria-current={active ? "step" : undefined}
                      data-active={active}
                      className="flex h-9 items-center justify-center rounded-full border border-white/15 px-3 text-[0.8rem] whitespace-nowrap text-white/45 transition-colors duration-500 data-[active=true]:border-white/35 data-[active=true]:bg-white/[0.07] data-[active=true]:text-white"
                    >
                      {active ? stop.step : stop.short}
                    </span>
                  </li>
                );
              })}
            </ol>

            <div className="grid max-w-[34rem] flex-1">
              {stops.map((stop) => (
                <section
                  key={stop.phase}
                  data-active={phase === stop.phase}
                  aria-hidden={phase !== stop.phase}
                  className="invisible [grid-area:1/1] opacity-0 transition-[opacity,visibility] duration-700 ease-out data-[active=true]:visible data-[active=true]:opacity-100"
                >
                  <h2 className="text-[clamp(1.6rem,1.1rem+2.1vw,2.6rem)] leading-[1.08] tracking-[-0.03em] text-white">
                    {stop.title}
                  </h2>
                  <p className="mt-4 max-w-[30rem] text-[clamp(0.95rem,0.9rem+0.2vw,1.0625rem)] leading-[1.5] text-white/60">
                    {stop.body}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2.5">
                    <Download label="Télécharger pour" store="iOS" />
                    <Download label="Télécharger pour" store="Android" />
                  </div>
                </section>
              ))}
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
              className="h-px w-4 bg-white/20 transition-[width,background-color] duration-500 data-[active=true]:w-7 data-[active=true]:bg-white/70"
            />
          ))}
        </ol>
      </div>
    </div>
  );
}
