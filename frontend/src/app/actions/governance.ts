"use server";

import { revalidatePath } from "next/cache";

import { apiAction, type ApiActionResult } from "@/lib/dal";
import type {
  AiSystemData,
  AiManagementData,
  AiSystemSave,
  AuditData,
  CatalogData,
  InitiativeData,
  MaturityData,
  MaturitySave,
  PolicyData,
  PolicyHistoryData,
  QuestionData,
  UserManagementData,
} from "@/lib/governance";

function refresh<T>(result: ApiActionResult<T>, paths: string[]): ApiActionResult<T> {
  if (result.ok) {
    paths.forEach((path) => revalidatePath(path));
  }

  return result;
}

function jsonBody(data: unknown): string {
  return JSON.stringify(data);
}

export async function saveMaturity(data: MaturitySave): Promise<ApiActionResult<MaturityData>> {
  return refresh(await apiAction<MaturityData>("/maturity/assessments", {
    method: "POST",
    body: jsonBody(data),
  }), ["/maturidade", "/dashboard"]);
}

export async function loadCatalog(): Promise<ApiActionResult<CatalogData>> {
  return apiAction<CatalogData>("/catalog");
}

export async function loadPolicies(): Promise<ApiActionResult<PolicyData[]>> {
  return apiAction<PolicyData[]>("/policies");
}

export async function loadAiSystems(): Promise<ApiActionResult<AiManagementData>> {
  return apiAction<AiManagementData>("/ai-systems");
}

export async function loadUsers(): Promise<ApiActionResult<UserManagementData>> {
  return apiAction<UserManagementData>("/users");
}

export async function createInitiative(data: Omit<InitiativeData, "id" | "area" | "area_id"> & { area_id: number }): Promise<ApiActionResult<InitiativeData>> {
  return refresh(await apiAction<InitiativeData>("/initiatives", {
    method: "POST",
    body: jsonBody(data),
  }), ["/iniciativas", "/dashboard"]);
}

export async function updateInitiativeStatus(id: number, status: InitiativeData["status"]): Promise<ApiActionResult<InitiativeData>> {
  return refresh(await apiAction<InitiativeData>(`/initiatives/${id}`, {
    method: "PATCH",
    body: jsonBody({ status }),
  }), ["/iniciativas", "/dashboard"]);
}

export async function saveQuestionnaire(
  questionnaireId: number | null,
  areaId: number,
  questions: Array<Omit<QuestionData, "id"> & { id?: number }>,
): Promise<ApiActionResult<{ id: number; area_id: number; name: string; questions: QuestionData[] }>> {
  const payload = questions.map(({ id, ...question }) => (
    id !== undefined && id > 0 ? { id, ...question } : question
  ));
  const result = await apiAction<{ id: number; area_id: number; name: string; questions: QuestionData[] }>(
    questionnaireId ? `/questionnaires/${questionnaireId}` : "/questionnaires",
    {
      method: questionnaireId ? "PUT" : "POST",
      body: jsonBody({ area_id: areaId, questions: payload }),
    },
  );
  return refresh(result, ["/questionarios"]);
}

export type CatalogAction =
  | { kind: "create-area"; data: { name: string; owner_id: number } }
  | { kind: "update-area"; id: number; data: { name: string; owner_id: number } }
  | { kind: "delete-area"; id: number }
  | { kind: "create-domain"; data: { area_id: number; name: string; description: string } }
  | { kind: "update-domain"; id: number; data: { name: string; description: string } }
  | { kind: "delete-domain"; id: number }
  | { kind: "create-asset"; data: Record<string, string | number | boolean> }
  | { kind: "update-asset"; id: number; data: Record<string, string | number | boolean> }
  | { kind: "delete-asset"; id: number };

export async function saveCatalogRecord(action: CatalogAction): Promise<ApiActionResult<unknown>> {
  const routes: Record<CatalogAction["kind"], { path: string; method: string }> = {
    "create-area": { path: "/areas", method: "POST" },
    "update-area": { path: `/areas/${"id" in action ? action.id : 0}`, method: "PATCH" },
    "delete-area": { path: `/areas/${"id" in action ? action.id : 0}`, method: "DELETE" },
    "create-domain": { path: "/domains", method: "POST" },
    "update-domain": { path: `/domains/${"id" in action ? action.id : 0}`, method: "PATCH" },
    "delete-domain": { path: `/domains/${"id" in action ? action.id : 0}`, method: "DELETE" },
    "create-asset": { path: "/assets", method: "POST" },
    "update-asset": { path: `/assets/${"id" in action ? action.id : 0}`, method: "PATCH" },
    "delete-asset": { path: `/assets/${"id" in action ? action.id : 0}`, method: "DELETE" },
  };
  const route = routes[action.kind];
  const body = "data" in action ? jsonBody(action.data) : undefined;
  const result = await apiAction<unknown>(route.path, { method: route.method, body });
  return refresh(result, ["/estrutura", "/privacidade-lgpd", "/dashboard"]);
}

export type PolicyAction =
  | { kind: "save"; id?: number; data: Record<string, string> | FormData }
  | { kind: "send-review"; id: number }
  | { kind: "approve"; id: number }
  | { kind: "return"; id: number; comment: string }
  | { kind: "new-version"; id: number; reason: string };

export async function loadPolicyHistory(id: number): Promise<ApiActionResult<PolicyHistoryData>> {
  return apiAction<PolicyHistoryData>(`/policies/${id}/history`);
}

export async function changePolicy(action: PolicyAction): Promise<ApiActionResult<PolicyData>> {
  let path = "/policies";
  let method = "POST";
  let data: unknown;

  if (action.kind === "save") {
    path = action.id ? `/policies/${action.id}` : "/policies";
    method = action.id ? "PATCH" : "POST";
    data = action.data;
    if (action.id && data instanceof FormData) {
      method = "POST";
      data.set("_method", "PATCH");
    }
  } else {
    const suffix = {
      "send-review": "send-review",
      approve: "approve",
      return: "return",
      "new-version": "new-version",
    }[action.kind];
    path = `/policies/${action.id}/${suffix}`;
    method = "POST";
    if (action.kind === "return") data = { comment: action.comment };
    if (action.kind === "new-version") data = { reason: action.reason };
  }

  return refresh(await apiAction<PolicyData>(path, {
    method,
    body: data === undefined ? undefined : data instanceof FormData ? data : jsonBody(data),
  }), ["/politicas", "/dashboard", "/auditoria"]);
}

export async function saveAiSystem(
  id: number | null,
  data: AiSystemSave,
): Promise<ApiActionResult<AiSystemData>> {
  return refresh(await apiAction<AiSystemData>(id ? `/ai-systems/${id}` : "/ai-systems", {
    method: id ? "PATCH" : "POST",
    body: jsonBody(data),
  }), ["/governanca-ia", "/dashboard", "/auditoria"]);
}

export async function deleteAiSystem(id: number): Promise<ApiActionResult<null>> {
  return refresh(await apiAction<null>(`/ai-systems/${id}`, { method: "DELETE" }), ["/governanca-ia", "/auditoria"]);
}

export async function inviteUser(data: {
  name: string;
  email: string;
  role_id: number;
  area_id: number;
}): Promise<ApiActionResult<{ id: number; message: string; mail_mode: string }>> {
  return refresh(await apiAction<{ id: number; message: string; mail_mode: string }>("/users/invitations", {
    method: "POST",
    body: jsonBody(data),
  }), ["/usuarios", "/auditoria"]);
}

export async function updateUser(
  id: number,
  data: { role_id: number; area_id: number; active: boolean },
): Promise<ApiActionResult<{ id: number; active: boolean }>> {
  return refresh(await apiAction<{ id: number; active: boolean }>(`/users/${id}`, {
    method: "PATCH",
    body: jsonBody(data),
  }), ["/usuarios", "/auditoria"]);
}

export async function searchAudit(search: string, category: string, page: number): Promise<ApiActionResult<AuditData>> {
  const query = new URLSearchParams({ search, category, page: String(page) });
  return apiAction<AuditData>(`/audit?${query.toString()}`);
}
