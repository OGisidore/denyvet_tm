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
};

export function SplitText({
  children,
  as: Tag = "span",
  className,
  roll = false,
  startIndex = 0,
}: SplitTextProps) {
  const words = children.split(" ");
  let charIndex = startIndex;

  return (
    <Tag className={className}>
      <span aria-hidden="true">
        {words.map((word, wordIndex) => {
          const characters: ReactNode[] = Array.from(word).map((char, i) => {
            const index = charIndex++;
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
