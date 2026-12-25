import Link from "next/link";

import { LogoMark } from "@/components/brands/brand";
import { TextReveal } from "@/lib/animation";

/* The same destinations the header offers, so the two agree. Several of
   these routes do not exist yet. */
const columns = [
  {
    title: "Denyvet",
    links: [
      { label: "Nos produits", href: "/solutions" },
      { label: "À propos", href: "/about" },
      { label: "Actualités", href: "/blogs" },
    ],
  },
  {
    title: "Nous joindre",
    links: [
      { label: "Contact", href: "/contact" },
      { label: "Carrières", href: "/careers" },
    ],
  },
];

/* A literal, not new Date(): reading the clock here would make the whole
   page render at request time under cacheComponents, and a copyright year
   is not worth losing the static prerender for. Bump it each January. */
const YEAR = 2026;

const legal = [
  { label: "Confidentialité", href: "/privacy" },
  { label: "Conditions", href: "/terms" },
];

export function SiteFooter() {
  return (
    <footer className="relative pt-section pb-section-sm">
      <div className="mx-auto max-w-[1600px] px-5 sm:px-8">
        <TextReveal
          as="p"
          className="max-w-[14ch] text-h2 leading-[0.98] tracking-[-0.04em] text-ink"
        >
          Prenez la première habitude.
        </TextReveal>

        <a
          href="#launch"
          className="mt-section-sm inline-flex items-center gap-3 rounded-full bg-ink py-3 pr-4 pl-6 text-body text-canvas transition-opacity hover:opacity-90"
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

        <div className="mt-section grid gap-section-sm border-t border-ink/10 pt-section-sm sm:grid-cols-[1fr_auto] sm:gap-16">
          <LogoMark className="h-auto w-full max-w-[13rem] text-ink" />

          <nav className="flex gap-12 sm:gap-20" aria-label="Pied de page">
            {columns.map((col) => (
              <div key={col.title}>
                <p className="text-body-xs text-ink/35">{col.title}</p>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        className="text-body text-ink/70 transition-colors hover:text-ink"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-section-sm flex flex-col gap-4 border-t border-ink/10 pt-6 text-body-xs text-ink/30 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; Denyvet {YEAR}. Tous droits réservés.</p>
          <ul className="flex gap-6">
            {legal.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors hover:text-ink/70">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
