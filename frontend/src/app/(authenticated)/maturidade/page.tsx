import { requireSessionUser } from "@/lib/dal";

import { MaturityScreen } from "./maturity-screen";

export default async function MaturityPage() {
  await requireSessionUser();
  return <MaturityScreen />;
}
