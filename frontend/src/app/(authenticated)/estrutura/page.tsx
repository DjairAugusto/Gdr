import { api, requireSessionUser } from "@/lib/dal";
import type { CatalogData } from "@/lib/governance";

import { StructureScreen } from "./structure-screen";

export default async function StructurePage() {
  await requireSessionUser();
  const data = await api<CatalogData>("/catalog");
  return <StructureScreen initialData={data} />;
}
