import { api, requirePermission } from "@/lib/dal";
import type { AiManagementData } from "@/lib/governance";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";

import { AiScreen } from "./ai-screen";

export default async function AiGovernancePage() {
  const user = await requirePermission(PERMISSIONS.aiSystemsView);
  const data = await api<AiManagementData>("/ai-systems");
  return <AiScreen initialData={data} canManage={hasPermission(user.permissions, PERMISSIONS.aiSystemsManage)} />;
}
