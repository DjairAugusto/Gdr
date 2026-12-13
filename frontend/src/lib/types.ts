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
