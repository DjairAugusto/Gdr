import { api, requireSessionUser } from "@/lib/dal";
import type { CatalogData } from "@/lib/governance";

import { PrivacyScreen } from "./privacy-screen";

export default async function PrivacyPage() {
  await requireSessionUser();
  const data = await api<CatalogData>("/catalog");
  return <PrivacyScreen initialData={data} />;
}
