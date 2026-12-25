import type { CSSProperties, ElementType, ReactNode } from "react";

/*
 * Splits a string into per-character spans so CSS can stagger them.
 */

type SplitTextProps = {
  children: string;
  as?: ElementType;
  className?: string;
  roll?: boolean;
  startIndex?: number;
  shuffle?: boolean;
};

/* Fisher-Yates seeded from the text, so server and client agree. */
function scatter(length: number, seed: number) {
  const order = Array.from({ length }, (_, i) => i);
  let state = seed || 1;
  for (let i = length - 1; i > 0; i--) {
    state = (state * 1664525 + 1013904223) >>> 0;
    const j = state % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function SplitText({
  children,
  as: Tag = "span",
  className,
  roll = false,
  startIndex = 0,
  shuffle = false,
}: SplitTextProps) {
  const words = children.split(" ");
  const order = shuffle
    ? scatter(
        children.replace(/ /g, "").length,
        Array.from(children).reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7),
      )
    : null;
  let slot = 0;

  return (
    <Tag className={className}>
      <span aria-hidden="true">
        {words.map((word, wordIndex) => {
          const characters: ReactNode[] = Array.from(word).map((char, i) => {
            const i2 = slot++;
            const index = (order ? order[i2] : i2) + startIndex;
            return (
              <span
                key={i}
                data-split-item=""
                data-char={roll ? char : undefined}
                style={{ "--char-index": index } as CSSProperties}
              >
                {char}
              </span>
            );
          });

          return (
            <span key={wordIndex} data-split-word="">
              {characters}
              {wordIndex < words.length - 1 && (
                <span data-split-space=""> </span>
              )}
            </span>
          );
        })}
      </span>
      <span className="sr-only">{children}</span>
    </Tag>
  );
}
