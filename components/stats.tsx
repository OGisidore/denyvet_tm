import { Section } from "@/components/section";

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
      <dl className="grid gap-y-section-sm border-t border-white/10 pt-section-sm sm:grid-cols-3 sm:gap-x-8">
        {figures.map((f) => (
          <div key={f.label}>
            <dt className="text-body-xs text-white/40">{f.label}</dt>
            <dd className="mt-3 text-h3 leading-none tracking-[-0.03em] text-white">
              {f.value}
            </dd>
            <p className="mt-3 text-body-xs text-white/25">au [date]</p>
          </div>
        ))}
      </dl>
    </Section>
  );
}
