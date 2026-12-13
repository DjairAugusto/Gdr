import { AppShell } from "@/components/app-shell";
import { requireSessionUser } from "@/lib/dal";

export default async function AuthenticatedLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await requireSessionUser();
  return <AppShell user={user}>{children}</AppShell>;
}