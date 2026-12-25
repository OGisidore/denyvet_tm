import type { ReactNode } from "react";

/** One rhythm for every section below the fold. */
export function Section({
  children,
  className = "",
  label,
}: {
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  return (
    <section aria-label={label} className={`relative py-section ${className}`}>
      <div className="mx-auto max-w-[1600px] px-5 sm:px-8">{children}</div>
    </section>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-body-xs text-white/40">{children}</p>;
}
