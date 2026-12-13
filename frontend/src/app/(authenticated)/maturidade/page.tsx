import { api, requireSessionUser } from "@/lib/dal";
import type { MaturityData } from "@/lib/governance";

import { MaturityScreen } from "./maturity-screen";

export default async function MaturityPage() {
  await requireSessionUser();
  const data = await api<MaturityData>("/maturity");
  return <MaturityScreen initialData={data} />;
}
