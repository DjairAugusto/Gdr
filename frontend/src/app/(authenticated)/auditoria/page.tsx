import { api, requirePermission } from "@/lib/dal";
import type { AuditData } from "@/lib/governance";
import { PERMISSIONS } from "@/lib/permissions";

import { AuditScreen } from "./audit-screen";

export default async function AuditPage() {
  await requirePermission(PERMISSIONS.auditView);
  const data = await api<AuditData>("/audit");
  return <AuditScreen initialData={data} />;
}
