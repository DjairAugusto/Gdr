export type MaturityData = {
  areas: Array<{
    id: number;
    name: string;
    owner: string | null;
    score: number | null;
    evaluated_at: string | null;
  }>;
  dimensions: Array<{ id: number; name: string; question: string | null }>;
  assessments: Array<{ area_id: number; dimension_id: number; value: number }>;
};

export type MaturitySave = {
  area_id: number;
  answers: Array<{ dimension_id: number; value: number }>;
};

export type InitiativeStatus = "Em andamento" | "Planejada" | "Concluída" | "Cancelada";
export type InitiativeData = {
  id: number;
  title: string;
  owner: string;
  area_id: number | null;
  area: string;
  status: InitiativeStatus;
  start: string | null;
  end: string | null;
  tasks: string[];
};

export type QuestionnaireData = {
  areas: Array<{ id: number; name: string }>;
  dimensions: Array<{ id: number; name: string }>;
  questionnaires: Array<{
    id: number;
    area_id: number;
    name: string;
    questions: QuestionData[];
  }>;
};

export type QuestionData = {
  id: number;
  text: string;
  required: boolean;
  dimension_id: number;
};

export type CatalogAsset = {
  id: number;
  name: string | null;
  personal_data: boolean;
  type: string;
  criticality: string;
  sensitivity: string;
  purpose: string;
  retention: string;
  legal_basis: string;
};

export type CatalogDomain = {
  id: number;
  name: string;
  description: string;
  assets: CatalogAsset[];
};

export type CatalogArea = {
  id: number;
  name: string;
  owner_id: number;
  owner: string | null;
  domains: CatalogDomain[];
};

export type CatalogData = {
  areas: CatalogArea[];
  members: Array<{ id: number; name: string }>;
};

export type PolicyData = {
  id: number;
  name: string;
  version: string;
  description: string;
  objective: string;
  scope: string;
  responsible: string;
  approver: string;
  format: "texto" | "arquivo";
  content: string | null;
  has_file: boolean;
  review_comment: string | null;
  status: "Rascunho" | "Em Revisao" | "Publicada" | "Obsoleta";
  author: string | null;
  updated_at: string;
};

export type PolicyHistoryData = Array<{
  id: number;
  version: string;
  created_at: string;
  user: string | null;
  snapshot: Record<string, string | null>;
}>;

export type AiSystemData = {
  id: number;
  name: string;
  version: string | null;
  type: string;
  stage: string;
  technical_owner: string;
  area_id: number;
  area: string | null;
  owner: string | null;
  purpose: string;
  data_sources: string | null;
  data_source_ids: number[];
  uses_personal_data: boolean;
  risk_level: "Baixo" | "Medio" | "Alto" | "Critico";
  risks_controls: string;
  status: "Em Avaliacao" | "Aprovado" | "Restrito" | "Descontinuado";
};

export type AiSystemSave = Omit<AiSystemData, "id" | "area" | "owner" | "data_sources">;

export type AiManagementData = {
  areas: Array<{ id: number; nome: string }>;
  assets: Array<{ id: number; name: string | null; area: string | null; domain: string | null }>;
  systems: AiSystemData[];
};

export type UserManagementData = {
  users: Array<{
    id: number;
    name: string;
    email: string;
    role_id: number;
    role: string | null;
    area_id: number | null;
    area: string | null;
    active: boolean;
  }>;
  roles: Array<{ id: number; nome: string }>;
  areas: Array<{ id: number; nome: string }>;
};

export type AuditData = {
  categories: string[];
  data: Array<{
    id: number;
    date: string;
    user: string;
    action: string;
    target: string;
    category: string;
  }>;
  current_page: number;
  last_page: number;
  total: number;
};
