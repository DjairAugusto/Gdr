import { api, requireSessionUser } from "@/lib/dal";
import type { CatalogData, InitiativeData } from "@/lib/governance";

import { InitiativesScreen } from "./initiatives-screen";

export default async function InitiativesPage() {
  await requireSessionUser();
  const [initiatives, catalog] = await Promise.all([
    api<InitiativeData[]>("/initiatives"),
    api<CatalogData>("/catalog"),
  ]);
  return <InitiativesScreen initialInitiatives={initiatives} areas={catalog.areas} />;
}
