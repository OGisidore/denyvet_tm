import Link from "next/link";

import { LogoMark } from "@/components/brands/brand";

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
        <p className="max-w-[14ch] text-h2 leading-[0.98] tracking-[-0.04em] text-white">
          Prenez la première habitude.
        </p>

        <a
          href="#launch"
          className="mt-section-sm inline-flex items-center gap-3 rounded-full bg-white py-3 pr-4 pl-6 text-body text-neutral-950 transition-opacity hover:opacity-90"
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

        <div className="mt-section grid gap-section-sm border-t border-white/10 pt-section-sm sm:grid-cols-[1fr_auto] sm:gap-16">
          <LogoMark className="h-auto w-full max-w-[13rem] text-white" />

          <nav className="flex gap-12 sm:gap-20" aria-label="Pied de page">
            {columns.map((col) => (
              <div key={col.title}>
                <p className="text-body-xs text-white/35">{col.title}</p>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        className="text-body text-white/70 transition-colors hover:text-white"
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

        <div className="mt-section-sm flex flex-col gap-4 border-t border-white/10 pt-6 text-body-xs text-white/30 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; Denyvet {YEAR}. Tous droits réservés.</p>
          <ul className="flex gap-6">
            {legal.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors hover:text-white/70">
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
