"use client";

import Link from "next/link";
import { useRef, type CSSProperties } from "react";

import { SplitText, useDisclosure } from "@/lib/animation";
import { useThemeUnder } from "@/lib/theme/use-theme-under";
import { BrandMarkSmall, ease, focusRing, Sparkle } from "./brands/brand";

interface MenuLink {
  label: string;
  href: string;
  external?: boolean;
}

const menuLinks : MenuLink[] = [
  { label: "Nos Produits", href: "/solutions" },
  { label: "À Propos", href: "/about" },
  { label: "Actualités", href: "/blogs" },
];

const utilityLinks : MenuLink[] = [
  { label: "Carrières", href: "/careers" },
  { label: "Contact", href: "/contact" },
];

export function Header() {
  const { open, close, toggle, state, triggerRef, containerRef } =
    useDisclosure();
  const headerRef = useRef<HTMLElement>(null);

  /* The bar stays over the page for the whole scroll, so it has to read on
     the drive and on the pages below it. It takes its colours from whatever
     it is sitting on; while the menu is open it stays dark, because the
     panel is what you are reading then, not the page. */
  useThemeUnder(headerRef, { force: open ? "dark" : undefined });

  return (
    <header
      ref={headerRef}
      data-theme="dark"
      data-theme-overlay=""
      className="fixed inset-x-0 top-0 z-50"
    >
      <div className="mx-auto flex h-20 max-w-[1600px] items-center justify-between gap-4 px-5 sm:px-8">
        <div
          ref={containerRef}
          data-state={state}
          className="group relative flex items-center"
        >
          {/* Sits outside the flow so the menu pill can slide under it. */}
          <Link
            href="/"
            aria-label="Accueil"
            tabIndex={open ? -1 : undefined}
            className={`absolute top-1/2 left-0 grid size-10 origin-left -translate-y-1/2 place-items-center overflow-hidden rounded-full border border-ink/15 bg-ink/5 text-ink backdrop-blur-sm transition hover:border-ink/35 hover:bg-ink/10 group-data-[state=open]:scale-0 group-data-[state=open]:opacity-0 ${ease} ${focusRing}`}
          >
                      <BrandMarkSmall className="size-6 transition-transform duration-[var(--duration-slower)] ease-[var(--ease-swing)] group-hover/logo:rotate-[360deg]" />
          </Link>

          <div
            className={`relative ml-13 transition-transform group-data-[state=open]:-translate-x-14 ${ease}`}
          >
            <button
              ref={triggerRef}
              type="button"
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={toggle}
              className={`anim-roll-trigger relative flex h-10 w-[98px] items-center rounded-full border border-ink/15 bg-ink/5 pl-4 text-sm text-ink backdrop-blur-sm transition-[width,background-color,border-color] hover:border-ink/35 hover:bg-ink/10 group-data-[state=open]:w-[244px] ${ease} ${focusRing}`}
            >
              <span aria-hidden="true" className="anim-burger">
                <span className="anim-burger-open">
                  <span className="anim-burger-bar" />
                  <span className="anim-burger-bar" />
                </span>
                <span className="anim-burger-close border border-ink/20 bg-ink/[0.08]">
                  <span className="anim-burger-bar" />
                  <span className="anim-burger-bar" />
                </span>
              </span>

              <span className="absolute top-1/2 right-5 -translate-y-1/2">
                <span className="anim-swap">
                  <SplitText roll className="anim-roll">
                    Menu
                  </SplitText>
                  <SplitText roll className="anim-roll">
                    Fermer
                  </SplitText>
                </span>
              </span>
            </button>

            <nav
              id="site-menu"
              aria-label="Navigation principale"
              inert={!open}
              className="anim-panel absolute top-12 left-1 w-[244px] overflow-hidden rounded-3xl border border-ink/10 bg-canvas/80 px-5 pt-3 pb-5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl"
            >
              <ul className="anim-dim">
                {menuLinks.map((link, index) => (
                  <li
                    key={link.href}
                    style={{ "--item-index": index } as CSSProperties}
                    className="anim-rule"
                  >
                    <Link
                      href={link.href}
                      onClick={close}
                      className={`block rounded-lg py-2.5 text-[19px] tracking-[-0.01em] text-ink/90 transition-colors hover:text-ink ${focusRing}`}
                    >
                      <SplitText className="anim-reveal">{link.label}</SplitText>
                    </Link>
                  </li>
                ))}
              </ul>

              <ul
                className={`anim-dim mt-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 translate-y-1/2 text-[13px] text-ink/40 opacity-0 transition duration-[var(--duration-medium)] ease-[var(--ease-custom)] group-data-[state=open]:translate-y-0 group-data-[state=open]:opacity-100 group-data-[state=open]:delay-[0.4s]`}
              >
                {utilityLinks.map((link) => (
                  <li key={link.href}>
                    {link.external ? (
                      <Link
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        onClick={close}
                        className={`rounded transition-colors hover:text-ink/80 ${focusRing}`}
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <Link
                        href={link.href}
                        onClick={close}
                        className={`rounded transition-colors hover:text-ink/80 ${focusRing}`}
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        <div className="flex items-center gap-4 sm:gap-6">
          <p className="hidden items-center gap-2.5 text-sm text-ink/55 md:flex">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-ink/10 text-ink/70">
              <Sparkle className="size-3" />
            </span>
              Une marque, mille possibilités.
          </p>

          <Link
            href="#launch"
            className={`anim-roll-trigger flex h-10 shrink-0 items-center rounded-full bg-ink px-5 text-sm font-medium whitespace-nowrap text-canvas transition-colors hover:bg-ink/85 ${focusRing}`}
          >
            <SplitText roll className="anim-roll">
              Nous découvrir
            </SplitText>
          </Link>
        </div>
      </div>
    </header>
  );
}
