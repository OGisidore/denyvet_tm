import { Eyebrow, Section } from "@/components/section";

/* Placeholder: the owner chooses who belongs here and writes the line. */
const names = [
  "James Clear,",
  "Anders Ericsson,",
  "Barbara Oakley,",
  "Cal Newport,",
  "BJ Fogg,",
];

export function Inspirations() {
  return (
    <Section label="Nos inspirations">
      <Eyebrow>Nos inspirations</Eyebrow>
      <ul className="mt-section-sm flex flex-wrap gap-x-5 gap-y-1">
        {names.map((n) => (
          <li
            key={n}
            className="text-h3 leading-[1.1] tracking-[-0.03em] text-white/25 transition-colors duration-300 hover:text-white"
          >
            {n}
          </li>
        ))}
      </ul>
      <p className="mt-section-sm max-w-[44ch] text-body-lg leading-relaxed text-white/60">
        Ceux qui ont montré qu&apos;une habitude s&apos;apprend, que l&apos;on
        progresse mieux à plusieurs, et qu&apos;un bon outil s&apos;efface
        derrière le travail.
      </p>
    </Section>
  );
}
