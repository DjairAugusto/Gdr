import { api, requirePermission } from "@/lib/dal";
import type { CatalogData, InitiativeData } from "@/lib/governance";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";

import { InitiativesScreen } from "./initiatives-screen";

export default async function InitiativesPage() {
  const user = await requirePermission(PERMISSIONS.initiativesView);
  const [initiatives, catalog] = await Promise.all([
    api<InitiativeData[]>("/initiatives"),
    api<CatalogData>("/catalog"),
  ]);
  return (
    <InitiativesScreen
      initialInitiatives={initiatives}
      areas={catalog.areas}
      canManage={hasPermission(user.permissions, PERMISSIONS.initiativesManage)}
    />
  );
}
