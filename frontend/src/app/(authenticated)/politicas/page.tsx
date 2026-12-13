import { api, requireSessionUser } from "@/lib/dal";
import type { PolicyData } from "@/lib/governance";

import { PolicyScreen } from "./policy-screen";

export default async function PoliciesPage() {
  await requireSessionUser();
  const policies = await api<PolicyData[]>("/policies");
  return <PolicyScreen initialPolicies={policies} />;
}
