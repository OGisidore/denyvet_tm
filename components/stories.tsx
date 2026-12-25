import { Eyebrow, Section } from "@/components/section";
import { TextReveal } from "@/lib/animation";

/* Placeholder: real people, real words, real numbers — all for the owner to
   supply. Bracketed values ship as brackets so nothing invented reads as
   fact, which is how the reference site handles its own unfilled fields. */
const stories = [
  { name: "[Prénom N.]", bio: "[Une ligne sur la personne et ce qu'elle a changé.]" },
  { name: "[Prénom N.]", bio: "[Une ligne sur la personne et ce qu'elle a changé.]" },
  { name: "[Prénom N.]", bio: "[Une ligne sur la personne et ce qu'elle a changé.]" },
];

const fields = [
  ["Habitude tenue depuis", "[durée]"],
  ["Jours d'affilée", "[nombre]"],
  ["Points gagnés en aidant", "[nombre]"],
];

export function Stories() {
  return (
    <Section label="Histoires d'utilisateurs">
      <Eyebrow>Histoires</Eyebrow>
      <TextReveal
        as="h2"
        className="mt-5 max-w-[18ch] text-h3 leading-[1.05] tracking-[-0.03em] text-ink"
      >
        Ça commence par une habitude, un soir de semaine.
      </TextReveal>

      {/* A scroller rather than a carousel: it keeps the keyboard, the
          trackpad and the screen reader working without a line of script. */}
      <ul className="mt-section-sm -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {stories.map((s, i) => (
          <li
            key={i}
            className="w-[min(85vw,24rem)] shrink-0 snap-start rounded-3xl border border-ink/10 bg-ink/[0.03] p-6 sm:p-8"
          >
            <p className="text-h5 tracking-[-0.02em] text-ink">{s.name}</p>
            <p className="mt-2 text-body text-ink/50">{s.bio}</p>

            <dl className="mt-8 space-y-3 border-t border-ink/10 pt-6">
              {fields.map(([label, value]) => (
                <div key={label} className="flex items-baseline justify-between gap-4">
                  <dt className="text-body-xs text-ink/40">{label}</dt>
                  <dd className="text-body text-ink/80">{value}</dd>
                </div>
              ))}
            </dl>

            <a
              href="#"
              className="mt-8 inline-flex items-center gap-2 text-body text-ink/70 transition-colors hover:text-ink"
            >
              Commencer comme [Prénom]
              <span aria-hidden="true">&rarr;</span>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
