import type { ReactNode } from "react";

import { logoutAction } from "@/app/actions/auth";
import type { SessionUser } from "@/lib/dal";

import { AppSidebar } from "./app-sidebar";
import styles from "./app-shell.module.css";

export function AppShell({ user, children }: { user: SessionUser; children: ReactNode }) {
  return <div className={styles.shell}><AppSidebar permissions={user.permissions} /><div className={styles.workspace}>
    <header className={styles.header}><div className={styles.organization}><span className={styles.organizationIcon}>▦</span><strong>{user.organizacao?.nome ?? "Organização"}</strong><span className={styles.status}>Tenant ativo</span></div>
      <div className={styles.profile}><div className={styles.profileText}><strong>{user.name}</strong><span>{user.papel?.nome ?? "Gestor executivo"}</span></div><span className={styles.profileAvatar}>{user.name.slice(0, 2).toUpperCase()}</span><form action={logoutAction} className={styles.logoutForm}><button className={styles.logoutButton} type="submit">Sair</button></form></div>
    </header><main className={styles.content}>{children}</main>
  </div></div>;
}