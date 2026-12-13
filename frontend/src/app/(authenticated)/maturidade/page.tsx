import { api, requirePermission } from "@/lib/dal";
import type { MaturityData } from "@/lib/governance";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";

import { MaturityScreen } from "./maturity-screen";

export default async function MaturityPage() {
  const user = await requirePermission(PERMISSIONS.maturityView);
  const data = await api<MaturityData>("/maturity");
  return <MaturityScreen initialData={data} canManage={hasPermission(user.permissions, PERMISSIONS.maturityManage)} />;
}
