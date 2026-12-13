import { api, requirePermission } from "@/lib/dal";
import type { PolicyData } from "@/lib/governance";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";

import { PolicyScreen } from "./policy-screen";

export default async function PoliciesPage() {
  const user = await requirePermission(PERMISSIONS.policiesView);
  const policies = await api<PolicyData[]>("/policies");
  return (
    <PolicyScreen
      initialPolicies={policies}
      canManage={hasPermission(user.permissions, PERMISSIONS.policiesManage)}
      canReview={hasPermission(user.permissions, PERMISSIONS.policiesReview)}
    />
  );
}
