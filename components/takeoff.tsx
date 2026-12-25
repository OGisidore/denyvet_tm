import { Sparkle } from "@/components/brands/brand";

/* Placeholder: the owner writes the final copy and the real destinations. */
export function Takeoff() {
  return (
    <section className="relative px-5 pt-24 pb-16 sm:px-8 sm:pt-32">
      <div className="mx-auto max-w-[1600px]">
        <p className="max-w-[22rem] text-sm text-white/45">
          <Sparkle className="mr-2 inline size-3.5 align-[-0.15em] text-white/35" />
          Trois produits, une seule route.
        </p>
        <p className="mt-6 text-[clamp(2rem,1.2rem+3.4vw,4.25rem)] leading-[1.02] tracking-[-0.035em] text-white">
          Commencez par la première
          <br className="hidden sm:block" /> habitude.
        </p>

        <div className="mt-12 flex flex-col gap-5 rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <p className="text-[clamp(1.1rem,0.95rem+0.7vw,1.6rem)] leading-tight tracking-[-0.02em] text-white">
            Prêt à prendre la route ?
          </p>
          <a
            href="#"
            className="inline-flex shrink-0 items-center gap-3 self-start rounded-full bg-white py-3 pr-4 pl-6 text-[0.95rem] text-neutral-950 transition-opacity hover:opacity-90 sm:self-auto"
          >
            Créer un compte
            <span
              aria-hidden="true"
              className="grid size-7 place-items-center rounded-full bg-neutral-950/10"
            >
              <svg viewBox="0 0 16 16" className="size-3.5 fill-none stroke-neutral-950 stroke-[1.6]">
                <path d="M4 12 12 4M6 4h6v6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
