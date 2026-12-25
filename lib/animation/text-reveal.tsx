"use client";

import {
  useEffect,
  useRef,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";

/*
 * Reveals a line of text when it comes into view: each item slides up out
 * of a mask while the whole line un-blurs.
 *
 * Words are always the mask, even when characters are the items. A mask per
 * character would give every character its own line box and the sentence
 * would wrap in the wrong places; masking the word keeps the text behaving
 * like text.
 */

type TextRevealProps = {
  children: string;
  as?: ElementType;
  className?: string;
  /** What moves. Words read calmer; characters suit a short headline. */
  by?: "words" | "chars";
  /** Seconds to wait once it is in view. */
  delay?: number;
  /** Reveal as soon as it mounts, for copy swapped in behind the viewport. */
  immediate?: boolean;
};

export function TextReveal({
  children,
  as: Tag = "span",
  className,
  by = "words",
  delay = 0,
  immediate = false,
}: TextRevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (immediate) {
      node.classList.add("is-inview");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-inview");
          observer.unobserve(entry.target);
        }
      },
      /* A little past the edge, so the line has finished arriving by the
         time it is somewhere you would actually be reading. */
      { rootMargin: "0px 0px -12% 0px", threshold: 0.1 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [immediate]);

  /* Split on whitespace but keep it: the gaps stay real text nodes, so the
     line still wraps and still copies as a sentence. */
  const chunks = children.split(/(\s+)/);
  const count = chunks.reduce((total, chunk) => {
    if (/^\s+$/.test(chunk) || chunk === "") return total;
    return total + (by === "chars" ? Array.from(chunk).length : 1);
  }, 0);

  let index = 0;

  return (
    <Tag
      ref={ref}
      data-text-reveal={by}
      className={className}
      style={
        {
          "--tr-count": count,
          ...(delay ? { "--tr-delay": `${delay}s` } : null),
        } as CSSProperties
      }
    >
      <span aria-hidden="true">
        {chunks.map((chunk, chunkIndex) => {
          if (chunk === "") return null;
          if (/^\s+$/.test(chunk)) return chunk;

          let items: ReactNode;
          if (by === "chars") {
            items = Array.from(chunk).map((char, i) => (
              <span
                key={i}
                data-split-item=""
                style={{ "--tr-i": index++ } as CSSProperties}
              >
                {char}
              </span>
            ));
          } else {
            items = (
              <span data-split-item="" style={{ "--tr-i": index++ } as CSSProperties}>
                {chunk}
              </span>
            );
          }

          return (
            <span key={chunkIndex} data-tr-mask="">
              {items}
            </span>
          );
        })}
      </span>
      <span className="sr-only">{children}</span>
    </Tag>
  );
}
