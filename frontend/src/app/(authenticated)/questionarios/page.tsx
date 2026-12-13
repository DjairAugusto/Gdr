import { api, requirePermission } from "@/lib/dal";
import type { QuestionnaireData } from "@/lib/governance";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";

import { QuestionnairesScreen } from "./questionnaires-screen";

export default async function QuestionnairesPage() {
  const user = await requirePermission(PERMISSIONS.questionnairesView);
  const data = await api<QuestionnaireData>("/questionnaires");
  return (
    <QuestionnairesScreen
      initialData={data}
      canManage={hasPermission(user.permissions, PERMISSIONS.questionnairesManage)}
    />
  );
}
