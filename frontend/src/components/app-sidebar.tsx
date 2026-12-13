"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { hasPermission, type Permission, PERMISSIONS } from "@/lib/permissions";

import styles from "./app-sidebar.module.css";

type IconName = "dashboard" | "structure" | "maturity" | "policy" | "initiatives" | "ai" | "audit" | "users" | "questionnaire";
type NavigationItem = { label: string; href: string; icon: IconName; permission: Permission };

const navigationGroups: { label: string; items: NavigationItem[] }[] = [
  { label: "Núcleo", items: [
    { label: "Painel executivo", href: "/dashboard", icon: "dashboard", permission: PERMISSIONS.dashboardView },
    { label: "Estrutura e catálogo", href: "/estrutura", icon: "structure", permission: PERMISSIONS.structureView },
    { label: "Maturidade", href: "/maturidade", icon: "maturity", permission: PERMISSIONS.maturityView },
  ] },
  { label: "Governança", items: [
    { label: "Políticas", href: "/politicas", icon: "policy", permission: PERMISSIONS.policiesView },
    { label: "Iniciativas", href: "/iniciativas", icon: "initiatives", permission: PERMISSIONS.initiativesView },
  ] },
  { label: "Conformidade", items: [
    { label: "Governança de IA", href: "/governanca-ia", icon: "ai", permission: PERMISSIONS.aiSystemsView },
    { label: "Trilha de auditoria", href: "/auditoria", icon: "audit", permission: PERMISSIONS.auditView },
  ] },
  { label: "Administração", items: [
    { label: "Usuários e perfis", href: "/usuarios", icon: "users", permission: PERMISSIONS.usersView },
    { label: "Questionários", href: "/questionarios", icon: "questionnaire", permission: PERMISSIONS.questionnairesView },
  ] },
];

function NavIcon({ name }: { name: IconName }) {
  const paths: Record<IconName, string> = {
    dashboard: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
    structure: "M12 4v5m0 0-6 4m6-4 6 4M6 13v5m12-5v5M3 18h6m6 0h6",
    maturity: "M5 3h14v18H5zM8 7h8M8 11h8M8 15h5",
    policy: "M6 3h9l3 3v15H6zM15 3v4h4M9 11h6M9 15h6",
    initiatives: "M5 5h2M10 5h9M5 12h2M10 12h9M5 19h2M10 19h9",
    ai: "M8 8h8v8H8zM5 10h3m8 0h3M5 14h3m8 0h3M10 5v3m4-3v3M10 16v3m4-3v3",
    audit: "M6 3h9l3 3v15H6zM15 3v4h3M9 12h6M9 16h6",
    users: "M16 20v-1a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v1M10 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0m7-7a3 3 0 0 1 0 6",
    questionnaire: "M6 3h9l3 3v15H6zM15 3v4h3M9 11h6M9 15h4M9 19h6",
  };
  return <svg viewBox="0 0 24 24" className={styles.icon} aria-hidden="true"><path d={paths[name]} /></svg>;
}

export function AppSidebar({ permissions }: { permissions: readonly string[] }) {
  const pathname = usePathname();
  const visibleGroups = navigationGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => hasPermission(permissions, item.permission)),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <aside className={styles.sidebar} aria-label="Navegação principal">
      <Link href="/dashboard" className={styles.brand} aria-label="Ir para o painel executivo">
        <span className={styles.brandMark}>✦</span><span>Governance Hub</span>
      </Link>
      <nav className={styles.navigation}>
        {visibleGroups.map((group) => <div className={styles.group} key={group.label}>
          <p className={styles.groupLabel}>{group.label}</p>
          {group.items.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return <Link className={`${styles.item} ${active ? styles.active : ""}`} href={item.href} key={item.href}>
              <NavIcon name={item.icon} /><span>{item.label}</span>
            </Link>;
          })}
        </div>)}
      </nav>
    </aside>
  );
}