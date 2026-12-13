import { api, requirePermission } from "@/lib/dal";
import type { CatalogData } from "@/lib/governance";
import { PERMISSIONS } from "@/lib/permissions";

import { PrivacyScreen } from "./privacy-screen";

export default async function PrivacyPage() {
  await requirePermission(PERMISSIONS.structureView);
  const data = await api<CatalogData>("/catalog");
  return <PrivacyScreen initialData={data} />;
}
