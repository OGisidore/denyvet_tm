import { Section } from "@/components/section";
import { TextReveal } from "@/lib/animation";

/* Placeholder: the owner writes the final answers. */
const questions = [
  {
    q: "Denyvet, c'est une application ou trois ?",
    a: "Trois applications qui partagent un compte et une même idée : organiser le quotidien, alléger le travail en équipe, et réviser sans rester seul. On peut n'en utiliser qu'une.",
  },
  {
    q: "Comment les points se transforment-ils en argent ?",
    a: "[À compléter : le barème, le seuil de retrait, le moyen de paiement et les délais.]",
  },
  {
    q: "Que fait l'IA exactement sur mes tâches ?",
    a: "Elle relance les personnes concernées et résume l'avancement. Elle ne décide ni des priorités ni de l'attribution sans validation.",
  },
  {
    q: "Mes données de révision sont-elles visibles par les autres ?",
    a: "[À compléter : ce qui est partagé pendant une session en direct et ce qui reste privé.]",
  },
  {
    q: "L'outil de productivité est-il vraiment gratuit ?",
    a: "[À compléter : ce que couvre la gratuité et ce qui ne l'est pas.]",
  },
];

export function Faq() {
  return (
    <Section label="Questions fréquentes">
      <TextReveal
        as="h2"
        className="max-w-[16ch] text-h3 leading-[1.05] tracking-[-0.03em] text-ink"
      >
        Les questions qui reviennent.
      </TextReveal>

      {/* Native disclosure: open/close, keyboard and screen-reader behaviour
          come from the browser rather than from script we would have to keep
          correct. */}
      <div className="mt-section-sm border-t border-ink/10">
        {questions.map((item) => (
          <details key={item.q} className="group border-b border-ink/10">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-left [&::-webkit-details-marker]:hidden">
              <span className="text-h5 tracking-[-0.015em] text-ink">
                {item.q}
              </span>
              <span
                aria-hidden="true"
                className="grid size-10 shrink-0 place-items-center rounded-full bg-ink/[0.07] transition-transform duration-300 group-open:rotate-45"
              >
                <svg viewBox="0 0 16 16" className="size-4 fill-none stroke-ink/70 stroke-[1.5]">
                  <path d="M8 3v10M3 8h10" strokeLinecap="round" />
                </svg>
              </span>
            </summary>
            <p className="max-w-[62ch] pr-14 pb-7 text-body leading-relaxed text-ink/55">
              {item.a}
            </p>
          </details>
        ))}
      </div>
    </Section>
  );
}
