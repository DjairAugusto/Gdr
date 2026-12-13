import { api, requirePermission } from "@/lib/dal";
import type { UserManagementData } from "@/lib/governance";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";

import { UsersScreen } from "./users-screen";

export default async function UsersPage() {
  const currentUser = await requirePermission(PERMISSIONS.usersView);
  const data = await api<UserManagementData>("/users");
  return (
    <UsersScreen
      initialData={data}
      currentUserId={currentUser.id}
      canManage={hasPermission(currentUser.permissions, PERMISSIONS.usersManage)}
    />
  );
}
