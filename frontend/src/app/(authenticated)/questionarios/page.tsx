import { requireSessionUser } from "@/lib/dal";

import { QuestionnairesScreen } from "./questionnaires-screen";

export default async function QuestionnairesPage() {
  await requireSessionUser();
  return <QuestionnairesScreen />;
}
