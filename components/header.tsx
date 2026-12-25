"use client";

import Link from "next/link";
import type { CSSProperties } from "react";

import { SplitText, useDisclosure } from "@/lib/animation";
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

  return (
    <header className="absolute inset-x-0 top-0 z-50">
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
            className={`absolute top-1/2 left-0 grid size-10 origin-left -translate-y-1/2 place-items-center overflow-hidden rounded-full border border-white/15 bg-white/5 text-white backdrop-blur-sm transition hover:border-white/35 hover:bg-white/10 group-data-[state=open]:scale-0 group-data-[state=open]:opacity-0 ${ease} ${focusRing}`}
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
              className={`anim-roll-trigger relative flex h-10 w-[98px] items-center rounded-full border border-white/15 bg-white/5 pl-4 text-sm text-white backdrop-blur-sm transition-[width,background-color,border-color] hover:border-white/35 hover:bg-white/10 group-data-[state=open]:w-[244px] ${ease} ${focusRing}`}
            >
              <span aria-hidden="true" className="anim-burger">
                <span className="anim-burger-open">
                  <span className="anim-burger-bar" />
                  <span className="anim-burger-bar" />
                </span>
                <span className="anim-burger-close border border-white/20 bg-white/[0.08]">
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
              className="anim-panel absolute top-12 left-1 w-[244px] overflow-hidden rounded-3xl border border-white/10 bg-neutral-900/70 px-5 pt-3 pb-5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl"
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
                      className={`block rounded-lg py-2.5 text-[19px] tracking-[-0.01em] text-white/90 transition-colors hover:text-white ${focusRing}`}
                    >
                      <SplitText className="anim-reveal">{link.label}</SplitText>
                    </Link>
                  </li>
                ))}
              </ul>

              <ul
                className={`anim-dim mt-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 translate-y-1/2 text-[13px] text-white/40 opacity-0 transition duration-[var(--duration-medium)] ease-[var(--ease-custom)] group-data-[state=open]:translate-y-0 group-data-[state=open]:opacity-100 group-data-[state=open]:delay-[0.4s]`}
              >
                {utilityLinks.map((link) => (
                  <li key={link.href}>
                    {link.external ? (
                      <Link
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        onClick={close}
                        className={`rounded transition-colors hover:text-white/80 ${focusRing}`}
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <Link
                        href={link.href}
                        onClick={close}
                        className={`rounded transition-colors hover:text-white/80 ${focusRing}`}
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
          <p className="hidden items-center gap-2.5 text-sm text-white/55 md:flex">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white/10 text-white/70">
              <Sparkle className="size-3" />
            </span>
              Une marque, mille possibilités.
          </p>

          <Link
            href="#launch"
            className={`anim-roll-trigger flex h-10 shrink-0 items-center rounded-full bg-white px-5 text-sm font-medium whitespace-nowrap text-neutral-950 transition-colors hover:bg-white/85 ${focusRing}`}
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
