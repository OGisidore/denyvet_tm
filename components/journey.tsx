"use client";

import { useEffect, useRef, useState } from "react";

import { RoadScene } from "@/components/road-scene";
import { PHASE, phaseAt } from "@/lib/scroll/progress";
import { useScrollProgress } from "@/lib/scroll/use-scroll-progress";

/* Placeholder: the owner writes the final copy. These say what each product
 * does, in his own words from the brief, so the layout can be judged. */
const stops = [
  {
    phase: PHASE.trunk,
    eyebrow: "Le trajet quotidien",
    title: "Tenir ses habitudes, un jour après l'autre.",
    body: "L'application mobile qui organise le quotidien et installe les habitudes qui durent. C'est la route que l'on refait chaque jour.",
  },
  {
    phase: PHASE.right,
    eyebrow: "La voie de droite",
    title: "La productivité, sans la charge de la relancer.",
    body: "Un outil de gestion de tâches gratuit, où l'IA porte la communication et les relances à votre place.",
  },
  {
    phase: PHASE.onward,
    eyebrow: "Plus loin sur la route",
    title: "Réviser ensemble, demander de l'aide, être payé pour en donner.",
    body: "Des sessions de révision en direct où l'on peut appeler à l'aide sans attendre. Chaque aide apportée rapporte des points monétisables.",
  },
];

export function Journey() {
  const containerRef = useRef<HTMLDivElement>(null);
  const roadRef = useRef<HTMLDivElement>(null);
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

      if (next !== current) {
        current = next;
        setPhase(next);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [readProgress]);

  return (
    <div ref={containerRef} className="relative h-[600vh]">
      <div className="sticky top-0 h-dvh overflow-hidden">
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
          {/* The copy sits left and a glowing rail will cross it sooner or
              later, wherever the camera is. This keeps it readable. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-neutral-950/95 via-neutral-950/45 via-28% to-transparent"
          />
        </div>

        <div className="relative z-10 mx-auto flex h-full max-w-[1600px] items-center px-5 sm:px-8">
          {stops.map((stop) => (
            <section
              key={stop.phase}
              data-active={phase === stop.phase}
              aria-hidden={phase !== stop.phase}
              className="absolute max-w-[34rem] opacity-0 transition-opacity duration-700 ease-out data-[active=true]:opacity-100"
            >
              <p className="text-sm tracking-[0.08em] text-white/45">
                {stop.eyebrow}
              </p>
              <h2 className="mt-4 text-[clamp(1.75rem,1.2rem+2.2vw,2.75rem)] leading-[1.1] tracking-[-0.03em] text-white">
                {stop.title}
              </h2>
              <p className="mt-5 text-[clamp(1rem,0.95rem+0.2vw,1.125rem)] leading-[1.5] text-white/60">
                {stop.body}
              </p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
