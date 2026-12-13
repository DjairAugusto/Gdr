export const PERMISSIONS = {
  dashboardView: "dashboard.view",
  structureView: "structure.view",
  areasManage: "areas.manage",
  domainsManage: "domains.manage",
  assetsManage: "assets.manage",
  maturityView: "maturity.view",
  maturityManage: "maturity.manage",
  initiativesView: "initiatives.view",
  initiativesManage: "initiatives.manage",
  policiesView: "policies.view",
  policiesManage: "policies.manage",
  policiesReview: "policies.review",
  aiSystemsView: "ai-systems.view",
  aiSystemsManage: "ai-systems.manage",
  auditView: "audit.view",
  usersView: "users.view",
  usersManage: "users.manage",
  questionnairesView: "questionnaires.view",
  questionnairesManage: "questionnaires.manage",
} as const;

export type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS];

export function hasPermission(granted: readonly string[], permission: Permission): boolean {
  return granted.includes(permission);
}
