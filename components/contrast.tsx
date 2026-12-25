import { Section } from "@/components/section";
import { TextReveal } from "@/lib/animation";

/* Placeholder: the owner writes the final copy and supplies the evidence
   behind any claim made here. */
export function Contrast() {
  return (
    <Section label="Ce que change Denyvet">
      <TextReveal
        as="p"
        className="max-w-[16ch] text-h3 leading-[1.05] tracking-[-0.03em] text-ink/30"
      >
        Une habitude met en moyenne 66 jours à tenir.
      </TextReveal>
      <TextReveal
        as="p"
        delay={0.1}
        className="mt-6 max-w-[20ch] text-h3 leading-[1.05] tracking-[-0.03em] text-ink sm:mt-10"
      >
        [Chiffre] des utilisateurs de Denyvet passent le cap.
      </TextReveal>
      <p className="mt-10 max-w-[48ch] text-body-xs leading-relaxed text-ink/35">
        * [Source du chiffre à renseigner.] Les résultats varient d&apos;une
        personne à l&apos;autre et ne préjugent pas des résultats futurs.
      </p>
    </Section>
  );
}
