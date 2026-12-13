import { api, requireSessionUser } from "@/lib/dal";
import type { QuestionnaireData } from "@/lib/governance";

import { QuestionnairesScreen } from "./questionnaires-screen";

export default async function QuestionnairesPage() {
  await requireSessionUser();
  const data = await api<QuestionnaireData>("/questionnaires");
  return <QuestionnairesScreen initialData={data} />;
}
