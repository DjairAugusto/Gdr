import { api, requireSessionUser } from "@/lib/dal";
import type { UserManagementData } from "@/lib/governance";

import { UsersScreen } from "./users-screen";

export default async function UsersPage() {
  const currentUser = await requireSessionUser();
  const data = await api<UserManagementData>("/users");
  return (
    <UsersScreen
      initialData={data}
      currentUserId={currentUser.id}
      canManage={currentUser.papel.nome === "CDO / Comitê de Governança"}
    />
  );
}
