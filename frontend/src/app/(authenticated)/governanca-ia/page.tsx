import { api, requireSessionUser } from "@/lib/dal";
import type { AiManagementData } from "@/lib/governance";

import { AiScreen } from "./ai-screen";

export default async function AiGovernancePage() {
  await requireSessionUser();
  const data = await api<AiManagementData>("/ai-systems");
  return <AiScreen initialData={data} />;
}
