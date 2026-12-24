"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/*
 * Open/closed state for an overlay anchored to a trigger.
 *
 * Handles the three ways a person expects to dismiss one: Escape, a click
 * outside, and activating something inside it. Escape returns focus to the
 * trigger, so the keyboard does not land back at the top of the document.
 */

export function useDisclosure(initial = false) {
  const [open, setOpen] = useState(initial);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setOpen(false), []);
  const toggle = useCallback(() => setOpen((value) => !value), []);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    }

    function onPointerDown(event: PointerEvent) {
      if (containerRef.current?.contains(event.target as Node)) return;
      setOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return {
    open,
    close,
    toggle,
    triggerRef,
    containerRef,
    /** Drives every [data-state] selector in animations.css. */
    state: open ? ("open" as const) : ("closed" as const),
  };
}
