import { api, requireSessionUser } from "@/lib/dal";
import type { AuditData } from "@/lib/governance";

import { AuditScreen } from "./audit-screen";

export default async function AuditPage() {
  await requireSessionUser();
  const data = await api<AuditData>("/audit");
  return <AuditScreen initialData={data} />;
}
