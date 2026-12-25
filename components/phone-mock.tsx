import type { ReactNode } from "react";

/*
 * A device frame with a plausible screen inside, drawn in markup rather than
 * shipped as an image: it stays sharp at any size, themes with the page, and
 * costs nothing to download.
 *
 * Placeholder: swap each screen for a real capture once the apps ship.
 */

function Row({
  label,
  meta,
  done,
  accent,
}: {
  label: string;
  meta: string;
  done?: boolean;
  accent?: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.04] px-2.5 py-2">
      <span
        className={[
          "grid size-5 shrink-0 place-items-center rounded-full border text-[9px]",
          done
            ? "border-transparent bg-[#FF9B18] text-neutral-950"
            : accent
              ? "border-[#FF9B18]/60 text-[#FF9B18]"
              : "border-white/20 text-white/40",
        ].join(" ")}
      >
        {done ? "✓" : "○"}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[10px] leading-tight text-white/85">
          {label}
        </span>
        <span className="block truncate text-[8px] leading-tight text-white/40">
          {meta}
        </span>
      </span>
    </div>
  );
}

const screens: Record<string, ReactNode> = {
  habits: (
    <>
      <p className="text-[8px] tracking-[0.12em] text-white/35">AUJOURD&apos;HUI</p>
      <p className="mt-1 text-[15px] leading-tight font-medium text-white">
        4 sur 6
      </p>
      <div className="mt-1 h-1 rounded-full bg-white/10">
        <div className="h-1 w-2/3 rounded-full bg-[#FF9B18]" />
      </div>
      <div className="mt-3 space-y-1.5">
        <Row label="Lire 20 minutes" meta="série de 12 jours" done />
        <Row label="Marcher 5 000 pas" meta="série de 31 jours" done />
        <Row label="Réviser le vocabulaire" meta="à faire avant 20 h" accent />
        <Row label="Se coucher avant minuit" meta="série de 4 jours" />
      </div>
    </>
  ),
  tasks: (
    <>
      <p className="text-[8px] tracking-[0.12em] text-white/35">SPRINT EN COURS</p>
      <p className="mt-1 text-[15px] leading-tight font-medium text-white">
        Refonte du tunnel
      </p>
      <div className="mt-2.5 rounded-xl border border-[#FF9B18]/30 bg-[#FF9B18]/[0.07] p-2">
        <p className="text-[8px] tracking-[0.1em] text-[#FF9B18]">RELANCE AUTOMATIQUE</p>
        <p className="mt-1 text-[9px] leading-snug text-white/70">
          « Maya, la maquette est en attente depuis 3 jours. Je te la remets
          en haut de liste ? »
        </p>
      </div>
      <div className="mt-2 space-y-1.5">
        <Row label="Maquettes du paiement" meta="Maya · en retard" accent />
        <Row label="Schéma de données" meta="Yanis · terminé" done />
        <Row label="Tests de bout en bout" meta="non assigné" />
      </div>
    </>
  ),
  study: (
    <>
      <p className="text-[8px] tracking-[0.12em] text-white/35">SESSION EN DIRECT</p>
      <p className="mt-1 text-[15px] leading-tight font-medium text-white">
        Analyse · 7 présents
      </p>
      <div className="mt-2.5 flex -space-x-1.5">
        {["#FF9B18", "#6aa9ff", "#5bff8f", "#ff6a8f", "#c99bff"].map((c) => (
          <span
            key={c}
            className="size-6 rounded-full border-2 border-neutral-900"
            style={{ background: c }}
          />
        ))}
        <span className="grid size-6 place-items-center rounded-full border-2 border-neutral-900 bg-white/15 text-[8px] text-white/70">
          +2
        </span>
      </div>
      <div className="mt-2.5 space-y-1.5">
        <Row label="Intégrales par parties" meta="Sofia demande de l'aide" accent />
        <Row label="Suites convergentes" meta="résolu par Karim · +15 pts" done />
      </div>
      <div className="mt-2.5 rounded-xl bg-[#FF9B18] py-1.5 text-center text-[10px] font-medium text-neutral-950">
        Proposer mon aide
      </div>
    </>
  ),
};

export function PhoneMock({
  screen,
  className,
}: {
  screen: keyof typeof screens | string;
  className?: string;
}) {
  return (
    <div className={className} aria-hidden="true">
      <div className="relative w-[13.5rem] rounded-[2rem] border border-white/15 bg-neutral-900 p-[5px] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] sm:w-[15rem]">
        {/* The island. Thin, dark, and centred, the way a phone reads at a
            glance without pretending to be any particular handset. */}
        <div className="absolute top-[13px] left-1/2 z-10 h-[14px] w-[62px] -translate-x-1/2 rounded-full bg-neutral-950" />
        <div className="relative overflow-hidden rounded-[1.7rem] bg-gradient-to-b from-neutral-900 to-neutral-950 px-3 pt-9 pb-4">
          {screens[screen] ?? null}
        </div>
      </div>
    </div>
  );
}
