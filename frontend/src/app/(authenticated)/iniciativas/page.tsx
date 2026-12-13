"use client";

import { useMemo, useState, type FormEvent } from "react";

import styles from "./initiatives.module.css";

type InitiativeStatus = "Em andamento" | "Planejada" | "Concluída" | "Cancelada";
type Initiative = {
  id: number;
  title: string;
  owner: string;
  area: string;
  status: InitiativeStatus;
  start: string;
  end: string;
  tasks: string[];
};

const initiatives: Initiative[] = [
  { id: 1, title: "Implantar dicionário de dados dos ativos críticos", owner: "Ana Ribeiro", area: "Dados Mestres e Metadados", status: "Em andamento", start: "12/08/2026", end: "30/11/2026", tasks: ["Levantar ativos críticos por área", "Definir segmentos de metadados", "Preencher dicionário — Vendas", "Preencher dicionário — Locação"] },
  { id: 2, title: "Criar cadastro mestre de clientes", owner: "Rafael Nunes", area: "Dados Mestres e Metadados", status: "Planejada", start: "01/09/2026", end: "15/12/2026", tasks: ["Mapear duplicidades entre sistemas", "Definir regra de identificação", "Validar cadastro com as áreas"] },
  { id: 3, title: "Catalogar integrações entre Vendas e Locação", owner: "Juliana Alves", area: "Integração e interoperabilidade", status: "Em andamento", start: "20/07/2026", end: "20/10/2026", tasks: ["Inventariar interfaces", "Documentar contratos de dados"] },
  { id: 4, title: "Programa de letramento em dados", owner: "Helena Prado", area: "Letramento em dados", status: "Concluída", start: "04/05/2026", end: "30/08/2026", tasks: ["Publicar trilha de aprendizagem", "Realizar encontros com as equipes"] },
  { id: 5, title: "Revisar modelagem de dados warehouse legado", owner: "Diego Matos", area: "Modelagem e arquitetura", status: "Cancelada", start: "15/06/2026", end: "30/09/2026", tasks: ["Avaliar tabelas sem uso", "Registrar riscos do legado"] },
];

const filters = ["Todas", "Em andamento", "Planejadas", "Concluídas", "Canceladas"] as const;

function statusClass(status: InitiativeStatus) {
  return status === "Em andamento" ? styles.inProgress : status === "Concluída" ? styles.completed : status === "Cancelada" ? styles.cancelled : styles.planned;
}

export default function InitiativesPage() {
  const [initiativeItems, setInitiativeItems] = useState(initiatives);
  const [filter, setFilter] = useState<(typeof filters)[number]>("Todas");
  const [selectedId, setSelectedId] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const selected = initiativeItems.find((initiative) => initiative.id === selectedId) ?? initiativeItems[0];
  const visibleInitiatives = useMemo(() => filter === "Todas" ? initiativeItems : initiativeItems.filter((initiative) => initiative.status === filter), [filter, initiativeItems]);
  const totalByStatus = (status: InitiativeStatus) => initiativeItems.filter((initiative) => initiative.status === status).length;

  function updateStatus(id: number, status: InitiativeStatus) {
    setInitiativeItems((current) => current.map((initiative) => initiative.id === id ? { ...initiative, status } : initiative));
  }

  function addInitiative(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const next: Initiative = {
      id: Math.max(...initiativeItems.map((initiative) => initiative.id)) + 1,
      title: String(form.get("title") ?? "").trim(),
      owner: String(form.get("owner") ?? "").trim() || "Não definido",
      area: String(form.get("area") ?? "").trim() || "Não definida",
      status: String(form.get("status") ?? "Planejada") as InitiativeStatus,
      start: String(form.get("start") ?? "") || "Não definida",
      end: String(form.get("end") ?? "") || "Não definida",
      tasks: String(form.get("tasks") ?? "").split("\n").map((task) => task.trim()).filter(Boolean),
    };

    if (!next.title) return;
    setInitiativeItems((current) => [...current, next]);
    setSelectedId(next.id);
    setIsModalOpen(false);
  }

  return (
    <section className={styles.page} aria-label="Iniciativas de melhoria e roadmap">
      <header className={styles.pageHeader}>
        <div><p className={styles.eyebrow}>Etapa 3 · Plano de ação</p><h1>Iniciativas de melhoria e roadmap</h1><p className={styles.description}>Planeje os programas que apoiam a evolução da governança, com responsáveis, cronograma e status.</p></div>
        <button type="button" className={styles.primaryButton} onClick={() => setIsModalOpen(true)}>+ Nova iniciativa</button>
      </header>

      <nav className={styles.filterBar} aria-label="Filtrar iniciativas">
        {filters.map((item) => <button key={item} type="button" className={filter === item ? styles.activeFilter : ""} onClick={() => setFilter(item)}>{item}<b>{item === "Todas" ? initiativeItems.length : totalByStatus(item as InitiativeStatus)}</b></button>)}
      </nav>

      <div className={styles.contentGrid}>
        <div>
          <div className={styles.summaryGrid}>{[["Total", initiativeItems.length], ["Em andamento", totalByStatus("Em andamento")], ["Planejadas", totalByStatus("Planejada")], ["Concluídas", totalByStatus("Concluída")], ["Canceladas", totalByStatus("Cancelada")]].map(([label, count]) => <div key={label} className={styles.summaryCard}><strong>{count}</strong><span>{label}</span><small>iniciativas</small></div>)}</div>
          <div className={styles.initiativeList}>{visibleInitiatives.map((initiative) => <button key={initiative.id} type="button" className={`${styles.initiativeRow} ${selected.id === initiative.id ? styles.selectedRow : ""}`} onClick={() => setSelectedId(initiative.id)}><div className={styles.titleCell}><strong>{initiative.title}</strong><small>{initiative.area}</small></div><span>{initiative.owner}</span><span>{initiative.start}</span><span>Não definida</span><select aria-label={`Situação de ${initiative.title}`} className={`${styles.statusSelect} ${statusClass(initiative.status)}`} value={initiative.status} onClick={(event) => event.stopPropagation()} onChange={(event) => updateStatus(initiative.id, event.target.value as InitiativeStatus)}>{filters.slice(1).map((option) => <option key={option} value={option}>{option}</option>)}</select></button>)}</div>
        </div>
        <aside className={styles.detailCard}><p className={styles.detailEyebrow}>Detalhes da iniciativa selecionada</p><h2>{selected.title}</h2><div className={styles.detailMeta}><span>Responsável<strong>{selected.owner}</strong></span><span>Cronograma<strong>{selected.start} — {selected.end}</strong></span><span>Status<select aria-label="Situação da iniciativa selecionada" className={`${styles.statusSelect} ${statusClass(selected.status)}`} value={selected.status} onChange={(event) => updateStatus(selected.id, event.target.value as InitiativeStatus)}>{filters.slice(1).map((option) => <option key={option} value={option}>{option}</option>)}</select></span></div><h3>Tarefas</h3><ul>{selected.tasks.map((task) => <li key={task}><span />{task}</li>)}</ul><div className={styles.detailNote}>As alterações ficam disponíveis apenas neste protótipo.</div></aside>
      </div>
      {isModalOpen && <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsModalOpen(false); }}>
        <form className={styles.modal} onSubmit={addInitiative} role="dialog" aria-modal="true" aria-labelledby="new-initiative-title">
          <header className={styles.modalHeader}><div><p className={styles.detailEyebrow}>Plano de ação</p><h2 id="new-initiative-title">Nova iniciativa</h2><p>Cadastre uma iniciativa para acompanhar no roadmap.</p></div><button type="button" className={styles.closeButton} aria-label="Fechar" onClick={() => setIsModalOpen(false)}>×</button></header>
          <div className={styles.modalFields}>
            <label className={styles.modalFieldWide}>Nome da iniciativa *<input name="title" required autoFocus placeholder="Ex.: Implantar catálogo de dados" /></label>
            <label>Responsável<input name="owner" placeholder="Nome do responsável" /></label>
            <label>Área<input name="area" placeholder="Área de negócio" /></label>
            <label>Status<select name="status" defaultValue="Planejada"><option>Planejada</option><option>Em andamento</option><option>Concluída</option><option>Cancelada</option></select></label>
            <label>Início<input name="start" type="date" /></label>
            <label>Fim<input name="end" type="date" /></label>
            <label className={styles.modalFieldWide}>Tarefas <span className={styles.fieldHint}>uma por linha</span><textarea name="tasks" rows={3} placeholder="Ex.: Mapear dados críticos&#10;Validar responsáveis" /></label>
          </div>
          <footer className={styles.modalFooter}><button type="button" className={styles.cancelButton} onClick={() => setIsModalOpen(false)}>Cancelar</button><button type="submit" className={styles.saveButton}>Cadastrar iniciativa</button></footer>
        </form>
      </div>}
    </section>
  );
}
