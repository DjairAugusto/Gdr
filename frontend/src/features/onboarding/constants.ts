export type OnboardingStage = "org" | "signup" | "area" | "domain" | "team" | "done";

export const STAGE_ORDER: OnboardingStage[] = ["org", "signup", "area", "domain", "team", "done"];

export const sectors = [
  "Serviços financeiros",
  "Saúde",
  "Varejo e e-commerce",
  "Indústria",
  "Tecnologia",
  "Setor público",
  "Educação",
  "Outro",
];

/**
 * Porte da organização. O value segue o enum do backend (`Pequena|Media|Grande`);
 * o rótulo exibido no select é descritivo (via optionLabel).
 */
export const sizes: Array<{ value: "Pequena" | "Media" | "Grande"; label: string }> = [
  { value: "Pequena", label: "Pequena (1–50 colaboradores)" },
  { value: "Media", label: "Média (51–200 colaboradores)" },
  { value: "Grande", label: "Grande (201+ colaboradores)" },
];