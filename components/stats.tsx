import { Section } from "@/components/section";
import { TextReveal } from "@/lib/animation";

/* Placeholder: bracketed values are for the owner to replace. Nothing here
   should ship as a figure until it is a real one. */
const figures = [
  { label: "Habitudes suivies sur Denyvet", value: "[—]" },
  { label: "Points reversés aux aidants", value: "[—]" },
  { label: "Sessions de révision en direct", value: "[—]" },
];

export function Stats() {
  return (
    <Section label="Denyvet en chiffres" className="pt-0">
      <dl className="grid gap-y-section-sm border-t border-ink/10 pt-section-sm sm:grid-cols-3 sm:gap-x-8">
        {figures.map((f, i) => (
          <div key={f.label}>
            <dt className="text-body-xs text-ink/40">{f.label}</dt>
            <dd className="mt-3 text-h3 leading-none tracking-[-0.03em] text-ink">
              <TextReveal delay={i * 0.08}>{f.value}</TextReveal>
            </dd>
            <p className="mt-3 text-body-xs text-ink/25">au [date]</p>
          </div>
        ))}
      </dl>
    </Section>
  );
}
