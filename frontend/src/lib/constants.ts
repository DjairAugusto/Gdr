export type OnboardingStage = "signup" | "org" | "area" | "domain" | "team" | "done";

export const STAGE_ORDER: OnboardingStage[] = ["signup", "org", "area", "domain", "team", "done"];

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

export const sizes = [
  "1–50 colaboradores",
  "51–200 colaboradores",
  "201–1.000 colaboradores",
  "1.001–5.000 colaboradores",
  "Mais de 5.000",
];
