export type Papel = {
  id: number;
  nome: string;
};

export type Cnae = {
  id: string;
  descricao: string;
};

export type SignupData = {
  name: string;
  email: string;
  password: string;
};

export type OrgData = {
  name: string;
  cnpj: string;
  sector: string;
  size: string;
  cnae: string;
};

export type AreaData = {
  name: string;
  owner: string;
};

export type DomainData = {
  name: string;
  description: string;
};

export type TeamData = {
  memberName: string;
  memberEmail: string;
  memberRole: string;
};

export type Errors<T> = Partial<Record<keyof T, string>>;

export type DashboardDimension = {
  id: number;
  name: string;
  score: number | null;
  assessment_count: number;
};

export type DashboardArea = {
  id: number;
  name: string;
  owner: string | null;
  score: number | null;
  assessed_at: string | null;
  dimension_scores: Array<{
    dimension_id: number;
    score: number | null;
  }>;
};

export type DashboardNetwork = {
  areas: Array<{
    id: number;
    name: string;
    asset_count: number;
    connection_count: number;
  }>;
  assets: Array<{
    id: number;
    name: string;
    area_id: number;
    connection_count: number;
  }>;
  asset_connections: Array<{ source: number; target: number }>;
  area_connections: Array<{ source: number; target: number; weight: number }>;
};

export type DashboardData = {
  organization: {
    id: number;
    name: string;
  };
  summary: {
    areas_count: number;
    domains_count: number;
    assets_count: number;
    sensitive_assets_count: number;
    published_policies_count: number;
    policies_in_review_count: number;
    completed_initiatives_count: number;
    non_cancelled_initiatives_count: number;
  };
  maturity: {
    overall_score: number | null;
    dimensions: DashboardDimension[];
    areas: DashboardArea[];
  };
  network: DashboardNetwork;
};
