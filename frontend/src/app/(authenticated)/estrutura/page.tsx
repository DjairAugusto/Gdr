import { api, requirePermission } from "@/lib/dal";
import type { CatalogData } from "@/lib/governance";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";

import { StructureScreen } from "./structure-screen";

export default async function StructurePage() {
  const user = await requirePermission(PERMISSIONS.structureView);
  const data = await api<CatalogData>("/catalog");
  return (
    <StructureScreen
      initialData={data}
      canManageAreas={hasPermission(user.permissions, PERMISSIONS.areasManage)}
      canManageDomains={hasPermission(user.permissions, PERMISSIONS.domainsManage)}
      canManageAssets={hasPermission(user.permissions, PERMISSIONS.assetsManage)}
    />
  );
}
