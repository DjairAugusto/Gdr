"use client";

import { FormEvent, useMemo, useState } from "react";

type Screen =
  | "welcome"
  | "signup"
  | "org"
  | "area"
  | "domain"
  | "team"
  | "done";

type ModalState = "login" | "onboarding" | null;

type SignupData = {
  name: string;
  email: string;
  password: string;
};

type OrgData = {
  name: string;
  cnpj: string;
  sector: string;
  size: string;
};

type AreaData = {
  name: string;
  owner: string;
};

type DomainData = {
  name: string;
  description: string;
};

type TeamData = {
  memberName: string;
  memberEmail: string;
  memberRole: string;
};

type Errors<T> = Partial<Record<keyof T, string>>;

const sectors = [
  "Serviços financeiros",
  "Saúde",
  "Varejo e e-commerce",
  "Indústria",
  "Tecnologia",
  "Setor público",
  "Educação",
  "Outro",
];

const sizes = [
  "1–50 colaboradores",
  "51–200 colaboradores",
  "201–1.000 colaboradores",
  "1.001–5.000 colaboradores",
  "Mais de 5.000",
];

const stepOrder: Screen[] = ["welcome", "signup", "org", "area", "domain", "team", "done"];

function Mark({ dark = false }: { dark?: boolean }) {
  return (
    <img
      className="mark"
      src={dark ? "/imgs/logo-fundoclaro.png" : "/imgs/logo-fundoescuro.png"}
      alt=""
      aria-hidden="true"
    />
  );
}

function Brand({ dark = false }: { dark?: boolean }) {
  return (
    <div className={`brand ${dark ? "brand-dark" : ""}`}>
      <Mark dark={dark} />
      <span>Governance Hub</span>
    </div>
  );
}

function StepProgress({ current, total }: { current: number; total: number }) {
  return (
    <div className="step-progress" aria-label={`Etapa ${current} de ${total}`}>
      <div className="step-dots" aria-hidden="true">
        {Array.from({ length: total }, (_, index) => {
          const stepNumber = index + 1;
          const active = stepNumber === current;
          const done = stepNumber < current;

          return (
            <span
              key={stepNumber}
              className={`step-dot ${active ? "active" : ""} ${done ? "done" : ""}`}
            />
          );
        })}
      </div>
      <span className="step-counter">
        {current} de {total}
      </span>
    </div>
  );
}

function Breadcrumb({ items }: { items: string[] }) {
  return (
    <nav className="breadcrumb" aria-label="Contexto">
      {items.map((item, index) => {
        const last = index === items.length - 1;

        return (
          <span key={`${item}-${index}`} className="breadcrumb-item">
            <span>{item}</span>
            {!last && <span className="breadcrumb-separator">›</span>}
          </span>
        );
      })}
    </nav>
  );
}

function FieldLabel({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label className="field-label" htmlFor={htmlFor}>
      {children}
    </label>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;

  return <p className="field-error">{message}</p>;
}

function InputShell({
  children,
  focused,
  invalid,
}: {
  children: React.ReactNode;
  focused: boolean;
  invalid: boolean;
}) {
  return (
    <div
      className={`field-shell ${focused ? "focused" : ""} ${invalid ? "invalid" : ""}`}
    >
      {children}
    </div>
  );
}

function TextField({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  autoComplete,
  error,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: "text" | "email" | "password";
  autoComplete?: string;
  error?: string;
}) {
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="input-group">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <InputShell focused={focused} invalid={Boolean(error)}>
        <input
          id={id}
          type={isPassword && showPassword ? "text" : type}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => onChange(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {isPassword && (
          <button
            type="button"
            className="password-toggle"
            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            onClick={() => setShowPassword((current) => !current)}
          >
            {showPassword ? "◉" : "◌"}
          </button>
        )}
      </InputShell>
      {error && <FieldError message={error} />}
    </div>
  );
}

function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  placeholder,
  error,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder: string;
  error?: string;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <div className="input-group">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <InputShell focused={focused} invalid={Boolean(error)}>
        <select
          id={id}
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => onChange(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </InputShell>
      {error && <FieldError message={error} />}
    </div>
  );
}

function TextAreaField({
  id,
  label,
  value,
  onChange,
  placeholder,
  error,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <div className="input-group">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <InputShell focused={focused} invalid={Boolean(error)}>
        <textarea
          id={id}
          rows={4}
          value={value}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => onChange(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
      </InputShell>
      {error && <FieldError message={error} />}
    </div>
  );
}

function PrimaryButton({ children, onClick, type = "button" }: { children: React.ReactNode; onClick?: () => void; type?: "button" | "submit" }) {
  return (
    <button type={type} className="primary-btn" onClick={onClick}>
      {children}
    </button>
  );
}

function SecondaryButton({ children, onClick, type = "button" }: { children: React.ReactNode; onClick?: () => void; type?: "button" | "submit" }) {
  return (
    <button type={type} className="secondary-btn" onClick={onClick}>
      {children}
    </button>
  );
}

function BackButton({ label = "Voltar", onClick }: { label?: string; onClick: () => void }) {
  return (
    <button type="button" className="back-btn" onClick={onClick}>
      ← {label}
    </button>
  );
}

function WelcomeStage({
  onCreate,
  onLogin,
}: {
  onCreate: () => void;
  onLogin: () => void;
}) {
  return (
    <>
      <div className="auth-header">
        <Brand dark />
        <button type="button" className="close-btn" aria-label="Fechar" onClick={onLogin}>
          ×
        </button>
      </div>

      <div className="form-heading">
        <h2>Configuração inicial</h2>
        <p>Crie sua organização e monte a governança dos dados em poucos passos.</p>
      </div>

      <div className="welcome-panel">
        <div className="welcome-copy">
          <h3>Organização, áreas, domínios e equipe em um único fluxo.</h3>
        </div>
      </div>

      <div className="action-stack">
        <PrimaryButton onClick={onCreate}>Criar conta</PrimaryButton>
        <SecondaryButton onClick={onLogin}>Já tenho conta</SecondaryButton>
      </div>
    </>
  );
}

function LoginStage({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: () => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <>
      <div className="auth-header">
        <Brand dark />
        <button type="button" className="close-btn" aria-label="Fechar login" onClick={onClose}>
          ×
        </button>
      </div>

      <div className="form-heading compact">
        <h2>Bem-vindo de volta</h2>
        <p>Acesse sua conta para continuar a governança dos seus dados.</p>
      </div>

      <form className="form-stack" onSubmit={handleSubmit}>
        <TextField
          id="login-email"
          label="E-mail"
          value={email}
          onChange={setEmail}
          placeholder="voce@empresa.com.br"
          type="email"
          autoComplete="email"
        />

        <TextField
          id="login-password"
          label="Senha"
          value={password}
          onChange={setPassword}
          placeholder="••••••••"
          type="password"
          autoComplete="current-password"
        />

        <button type="button" className="text-link inline-link">
          Esqueceu a senha?
        </button>

        <PrimaryButton type="submit">Entrar</PrimaryButton>

        {submitted && (
          <p className="success-text" role="status">
            Pronto. A autenticação será conectada ao backend.
          </p>
        )}
      </form>

      <p className="muted-link">
        Ainda não tem conta? <button type="button" className="text-link" onClick={onCreate}>Criar conta</button>
      </p>
    </>
  );
}

function SignupStage({
  onNext,
  onBack,
}: {
  onNext: (value: SignupData) => void;
  onBack: () => void;
}) {
  const [form, setForm] = useState<SignupData>({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Errors<SignupData>>({});

  function validate(): Errors<SignupData> {
    const next: Errors<SignupData> = {};

    if (!form.name.trim()) next.name = "Informe seu nome completo.";
    if (!form.email.trim()) next.email = "Informe seu e-mail corporativo.";
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = "E-mail inválido.";
    if (!form.password) next.password = "Informe sua senha.";

    return next;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) onNext(form);
  }

  return (
    <>
      <div className="auth-header">
        <Brand dark />
        <button type="button" className="close-btn" aria-label="Fechar" onClick={onBack}>
          ×
        </button>
      </div>

      <StepProgress current={1} total={5} />

      <div className="form-heading compact">
        <h2>Crie sua conta</h2>
        <p>Configure o acesso da sua equipe e comece a governar dados com clareza.</p>
      </div>

      <form className="form-stack" onSubmit={handleSubmit}>
        <TextField
          id="signup-name"
          label="Nome completo"
          value={form.name}
          onChange={(value) => setForm((current) => ({ ...current, name: value }))}
          placeholder="Maria da Silva"
          error={errors.name}
        />

        <TextField
          id="signup-email"
          label="E-mail corporativo"
          value={form.email}
          onChange={(value) => setForm((current) => ({ ...current, email: value }))}
          placeholder="maria@empresa.com.br"
          type="email"
          autoComplete="email"
          error={errors.email}
        />

        <TextField
          id="signup-password"
          label="Senha"
          value={form.password}
          onChange={(value) => setForm((current) => ({ ...current, password: value }))}
          placeholder="Crie uma senha"
          type="password"
          autoComplete="new-password"
          error={errors.password}
        />

        <div className="button-row">
          <BackButton onClick={onBack} label="Voltar" />
          <PrimaryButton type="submit">Continuar</PrimaryButton>
        </div>
      </form>
    </>
  );
}

function OrgStage({
  onNext,
  onBack,
}: {
  onNext: (value: OrgData) => void;
  onBack: () => void;
}) {
  const [form, setForm] = useState<OrgData>({
    name: "",
    cnpj: "",
    sector: "",
    size: "",
  });
  const [errors, setErrors] = useState<Errors<OrgData>>({});

  function validate(): Errors<OrgData> {
    const next: Errors<OrgData> = {};
    if (!form.name.trim()) next.name = "Informe o nome da organização.";
    if (!form.cnpj.trim()) next.cnpj = "Informe o CNPJ.";
    if (!form.sector) next.sector = "Selecione um setor.";
    if (!form.size) next.size = "Selecione o porte.";
    return next;
  }

  function setValue<K extends keyof OrgData>(key: K, value: OrgData[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) onNext(form);
  }

  return (
    <>
      <div className="auth-header">
        <Brand dark />
        <button type="button" className="close-btn" aria-label="Fechar" onClick={onBack}>
          ×
        </button>
      </div>

      <StepProgress current={2} total={5} />
      <Breadcrumb items={["Conta", "Organização"]} />

      <div className="form-heading compact padded">
        <h2>Sobre sua organização</h2>
        <p>Vamos configurar os dados base da sua empresa para iniciar a governança.</p>
      </div>

      <form className="form-stack" onSubmit={handleSubmit}>
        <TextField
          id="org-name"
          label="Nome da organização"
          value={form.name}
          onChange={(value) => setValue("name", value)}
          placeholder="Companhia Brasileira de Locação"
          error={errors.name}
        />

        <TextField
          id="org-cnpj"
          label="CNPJ"
          value={form.cnpj}
          onChange={(value) => setValue("cnpj", value)}
          placeholder="00.000.000/0000-00"
          error={errors.cnpj}
        />

        <SelectField
          id="org-sector"
          label="Setor"
          value={form.sector}
          onChange={(value) => setValue("sector", value)}
          options={sectors}
          placeholder="Selecione o setor"
          error={errors.sector}
        />

        <SelectField
          id="org-size"
          label="Porte"
          value={form.size}
          onChange={(value) => setValue("size", value)}
          options={sizes}
          placeholder="Selecione o porte"
          error={errors.size}
        />

        <div className="button-row">
          <BackButton onClick={onBack} label="Voltar" />
          <PrimaryButton type="submit">Continuar</PrimaryButton>
        </div>
      </form>
    </>
  );
}

function AreaStage({
  orgName,
  onNext,
  onBack,
}: {
  orgName: string;
  onNext: (value: AreaData) => void;
  onBack: () => void;
}) {
  const [form, setForm] = useState<AreaData>({ name: "", owner: "" });
  const [errors, setErrors] = useState<Errors<AreaData>>({});

  function validate(): Errors<AreaData> {
    const next: Errors<AreaData> = {};
    if (!form.name.trim()) next.name = "Informe o nome da área.";
    if (!form.owner.trim()) next.owner = "Informe o Data Owner responsável.";
    return next;
  }

  function setValue<K extends keyof AreaData>(key: K, value: AreaData[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) onNext(form);
  }

  return (
    <>
      <div className="auth-header">
        <Brand dark />
        <button type="button" className="close-btn" aria-label="Fechar" onClick={onBack}>
          ×
        </button>
      </div>

      <StepProgress current={3} total={5} />
      <Breadcrumb items={[orgName, "Áreas"]} />

      <div className="form-heading compact padded">
        <h2>Cadastre a área</h2>
        <p>Defina a área responsável pela governança e sua liderança.</p>
      </div>

      <form className="form-stack" onSubmit={handleSubmit}>
        <TextField
          id="area-name"
          label="Nome da área"
          value={form.name}
          onChange={(value) => setValue("name", value)}
          placeholder="Vendas, Operações, TI, Financeiro"
          error={errors.name}
        />

        <TextField
          id="area-owner"
          label="Data Owner"
          value={form.owner}
          onChange={(value) => setValue("owner", value)}
          placeholder="Nome do responsável"
          error={errors.owner}
        />

        <div className="button-row">
          <BackButton onClick={onBack} label="Voltar" />
          <PrimaryButton type="submit">Continuar</PrimaryButton>
        </div>
      </form>
    </>
  );
}

function DomainStage({
  orgName,
  areaName,
  onNext,
  onBack,
}: {
  orgName: string;
  areaName: string;
  onNext: (value: DomainData) => void;
  onBack: () => void;
}) {
  const [form, setForm] = useState<DomainData>({ name: "", description: "" });
  const [errors, setErrors] = useState<Errors<DomainData>>({});

  function validate(): Errors<DomainData> {
    const next: Errors<DomainData> = {};
    if (!form.name.trim()) next.name = "Informe o nome do domínio.";
    if (!form.description.trim()) next.description = "Descreva brevemente o domínio.";
    return next;
  }

  function setValue<K extends keyof DomainData>(key: K, value: DomainData[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) onNext(form);
  }

  return (
    <>
      <div className="auth-header">
        <Brand dark />
        <button type="button" className="close-btn" aria-label="Fechar" onClick={onBack}>
          ×
        </button>
      </div>

      <StepProgress current={4} total={5} />
      <Breadcrumb items={[orgName, areaName, "Domínios"]} />

      <div className="form-heading compact padded">
        <h2>Defina o domínio</h2>
        <p>Descreva a região de dados e o objetivo principal deste domínio.</p>
      </div>

      <form className="form-stack" onSubmit={handleSubmit}>
        <TextField
          id="domain-name"
          label="Nome do domínio"
          value={form.name}
          onChange={(value) => setValue("name", value)}
          placeholder="CRM, Locação, Financeiro, Dados Pessoais"
          error={errors.name}
        />

        <TextAreaField
          id="domain-description"
          label="Descrição"
          value={form.description}
          onChange={(value) => setValue("description", value)}
          placeholder="Descreva o uso, a finalidade e o tipo de dados deste domínio."
          error={errors.description}
        />

        <div className="button-row">
          <BackButton onClick={onBack} label="Voltar" />
          <PrimaryButton type="submit">Continuar</PrimaryButton>
        </div>
      </form>
    </>
  );
}

function TeamStage({
  orgName,
  areaName,
  domainName,
  onNext,
  onBack,
}: {
  orgName: string;
  areaName: string;
  domainName: string;
  onNext: (value: TeamData) => void;
  onBack: () => void;
}) {
  const [form, setForm] = useState<TeamData>({
    memberName: "",
    memberEmail: "",
    memberRole: "",
  });
  const [errors, setErrors] = useState<Errors<TeamData>>({});

  function validate(): Errors<TeamData> {
    const next: Errors<TeamData> = {};
    if (!form.memberName.trim()) next.memberName = "Informe o nome do responsável.";
    if (!form.memberEmail.trim()) next.memberEmail = "Informe o e-mail da pessoa.";
    else if (!/^\S+@\S+\.\S+$/.test(form.memberEmail.trim())) next.memberEmail = "E-mail inválido.";
    if (!form.memberRole.trim()) next.memberRole = "Selecione ou informe a função.";
    return next;
  }

  function setValue<K extends keyof TeamData>(key: K, value: TeamData[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) onNext(form);
  }

  return (
    <>
      <div className="auth-header">
        <Brand dark />
        <button type="button" className="close-btn" aria-label="Fechar" onClick={onBack}>
          ×
        </button>
      </div>

      <StepProgress current={5} total={5} />
      <Breadcrumb items={[orgName, areaName, domainName, "Equipe"]} />

      <div className="form-heading compact padded">
        <h2>Quem vai liderar?</h2>
        <p>Defina a pessoa responsável pela execução do domínio e sua função.</p>
      </div>

      <form className="form-stack" onSubmit={handleSubmit}>
        <TextField
          id="team-name"
          label="Nome do responsável"
          value={form.memberName}
          onChange={(value) => setValue("memberName", value)}
          placeholder="Helena Prado"
          error={errors.memberName}
        />

        <TextField
          id="team-email"
          label="E-mail"
          value={form.memberEmail}
          onChange={(value) => setValue("memberEmail", value)}
          placeholder="helena@empresa.com.br"
          type="email"
          autoComplete="email"
          error={errors.memberEmail}
        />

        <TextField
          id="team-role"
          label="Função"
          value={form.memberRole}
          onChange={(value) => setValue("memberRole", value)}
          placeholder="CDO, Data Owner, Analista de dados"
          error={errors.memberRole}
        />

        <div className="button-row">
          <BackButton onClick={onBack} label="Voltar" />
          <PrimaryButton type="submit">Finalizar</PrimaryButton>
        </div>
      </form>
    </>
  );
}

function DoneStage({
  orgName,
  areaName,
  domainName,
  team,
  onClose,
}: {
  orgName: string;
  areaName: string;
  domainName: string;
  team: TeamData;
  onClose: () => void;
}) {
  const summary = useMemo(
    () => [
      { label: "Organização", value: orgName },
      { label: "Área", value: areaName },
      { label: "Domínio", value: domainName },
      { label: "Equipe", value: team.memberName ? `${team.memberName} · ${team.memberRole}` : "—" },
    ],
    [areaName, domainName, orgName, team.memberName, team.memberRole]
  );

  return (
    <>
      <div className="auth-header">
        <Brand dark />
        <button type="button" className="close-btn" aria-label="Fechar" onClick={onClose}>
          ×
        </button>
      </div>

      <div className="form-heading compact">
        <h2>Configuração concluída</h2>
        <p>A sua governança foi iniciada com os principais elementos da organização.</p>
      </div>

      <div className="summary-card">
        <div className="summary-header">Resumo</div>
        <div className="summary-list">
          {summary.map((item) => (
            <div key={item.label} className="summary-row">
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </div>
          ))}
        </div>
      </div>

      <div className="action-stack narrow">
        <PrimaryButton onClick={onClose}>Ir para o painel</PrimaryButton>
      </div>
    </>
  );
}

export default function Home() {
  const [modalState, setModalState] = useState<ModalState>(null);
  const [authScreen, setAuthScreen] = useState<Screen>("signup");
  const [signupData, setSignupData] = useState<SignupData>({ name: "", email: "", password: "" });
  const [orgData, setOrgData] = useState<OrgData>({ name: "", cnpj: "", sector: "", size: "" });
  const [areaData, setAreaData] = useState<AreaData>({ name: "", owner: "" });
  const [domainData, setDomainData] = useState<DomainData>({ name: "", description: "" });
  const [teamData, setTeamData] = useState<TeamData>({ memberName: "", memberEmail: "", memberRole: "" });

  function closeModal() {
    setModalState(null);
    setAuthScreen("signup");
  }

  function openLogin() {
    setModalState("login");
    setAuthScreen("signup");
  }

  function openOnboarding() {
    setModalState("onboarding");
    setAuthScreen("signup");
  }

  const renderStage = () => {
    if (modalState === "login") {
      return <LoginStage onClose={closeModal} onCreate={openOnboarding} />;
    }

    switch (authScreen) {
      case "signup":
        return (
          <SignupStage
            onBack={() => setAuthScreen("welcome")}
            onNext={(value) => {
              setSignupData(value);
              setAuthScreen("org");
            }}
          />
        );
      case "org":
        return (
          <OrgStage
            onBack={() => setAuthScreen("signup")}
            onNext={(value) => {
              setOrgData(value);
              setAuthScreen("area");
            }}
          />
        );
      case "area":
        return (
          <AreaStage
            orgName={orgData.name || "Organização"}
            onBack={() => setAuthScreen("org")}
            onNext={(value) => {
              setAreaData(value);
              setAuthScreen("domain");
            }}
          />
        );
      case "domain":
        return (
          <DomainStage
            orgName={orgData.name || "Organização"}
            areaName={areaData.name || "Área"}
            onBack={() => setAuthScreen("area")}
            onNext={(value) => {
              setDomainData(value);
              setAuthScreen("team");
            }}
          />
        );
      case "team":
        return (
          <TeamStage
            orgName={orgData.name || "Organização"}
            areaName={areaData.name || "Área"}
            domainName={domainData.name || "Domínio"}
            onBack={() => setAuthScreen("domain")}
            onNext={(value) => {
              setTeamData(value);
              setAuthScreen("done");
            }}
          />
        );
      case "done":
        return (
          <DoneStage
            orgName={orgData.name || "Organização"}
            areaName={areaData.name || "Área"}
            domainName={domainData.name || "Domínio"}
            team={teamData}
            onClose={closeModal}
          />
        );
      default:
        return (
          <SignupStage
            onBack={() => setAuthScreen("signup")}
            onNext={(value) => {
              setSignupData(value);
              setAuthScreen("org");
            }}
          />
        );
    }
  };

  return (
    <main className="landing-shell">
      <section className="hero" aria-label="Apresentacao do Governance Hub">
        <div className="hero-glow" />
        <Brand />

        <div className="hero-copy">
          <p className="eyebrow">Governança para o que importa</p>
          <h1>
            Governança de dados que
            <br />
            <em>finalmente</em> faz sentido
          </h1>
          <p className="intro">
            Catálogo de ativos, maturidade por área em radar DAMA-DMBOK,
            <br className="desktop-break" /> LGPD e governança de IA. Configure sua organização,
            áreas e
            <br className="desktop-break" /> domínios em menos de três minutos.
          </p>

          <div className="hero-actions">
            <button className="primary-button" type="button" onClick={openOnboarding}>
              Comecar configuracao
            </button>
            <button className="secondary-button" type="button" onClick={openLogin}>
              Ja tenho conta
            </button>
          </div>
        </div>

        <p className="standards">Alinhado ao DAMA-DMBOK · LGPD · ISO/IEC 23894</p>
      </section>

      {modalState && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={() => setModalState(null)}
        >
          <section
            className="auth-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            {renderStage()}
          </section>
        </div>
      )}
    </main>
  );
}