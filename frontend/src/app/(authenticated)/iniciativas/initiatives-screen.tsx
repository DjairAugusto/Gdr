"use client";

import { useMemo, useState, type FormEvent } from "react";

import { createInitiative, updateInitiativeStatus } from "@/app/actions/governance";
import type { CatalogArea, InitiativeData, InitiativeStatus } from "@/lib/governance";

import styles from "./initiatives.module.css";

const filters = ["Todas", "Em andamento", "Planejada", "Concluída", "Cancelada"] as const;

function statusClass(status: InitiativeStatus) {
  return status === "Em andamento" ? styles.inProgress : status === "Concluída" ? styles.completed : status === "Cancelada" ? styles.cancelled : styles.planned;
}

function formatDate(value: string | null) {
  if (!value) return "Não definida";
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`));
}

export function InitiativesScreen({
  initialInitiatives,
  areas,
  canManage,
}: {
  initialInitiatives: InitiativeData[];
  areas: CatalogArea[];
  canManage: boolean;
}) {
  const [initiativeItems, setInitiativeItems] = useState(initialInitiatives);
  const [filter, setFilter] = useState<(typeof filters)[number]>("Todas");
  const [selectedId, setSelectedId] = useState<number | null>(initialInitiatives[0]?.id ?? null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const selected = initiativeItems.find((initiative) => initiative.id === selectedId);
  const visibleInitiatives = useMemo(() => filter === "Todas" ? initiativeItems : initiativeItems.filter((initiative) => initiative.status === filter), [filter, initiativeItems]);
  const totalByStatus = (status: InitiativeStatus) => initiativeItems.filter((initiative) => initiative.status === status).length;

  async function updateStatus(id: number, status: InitiativeStatus) {
    setError("");
    const result = await updateInitiativeStatus(id, status);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setInitiativeItems((current) => current.map((initiative) => initiative.id === id ? result.data : initiative));
  }

  async function addInitiative(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const areaId = Number(form.get("area_id"));
    const payload = {
      title: String(form.get("title") ?? "").trim(),
      owner: String(form.get("owner") ?? "").trim(),
      area_id: areaId,
      status: String(form.get("status") ?? "Planejada") as InitiativeStatus,
      start: String(form.get("start") ?? ""),
      end: String(form.get("end") ?? ""),
      tasks: String(form.get("tasks") ?? "").split("\n").map((task) => task.trim()).filter(Boolean),
    };

    setIsSaving(true);
    setError("");
    const result = await createInitiative(payload);
    setIsSaving(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    setInitiativeItems((current) => [...current, result.data]);
    setSelectedId(result.data.id);
    setIsModalOpen(false);
  }

  return (
    <section className={styles.page} aria-label="Iniciativas de melhoria e roadmap">
      <header className={styles.pageHeader}>
        <div><p className={styles.eyebrow}>Etapa 3 · Plano de ação</p><h1>Iniciativas de melhoria e roadmap</h1><p className={styles.description}>Planeje os programas que apoiam a evolução da governança, com responsáveis, cronograma e status.</p></div>
        {canManage && <button type="button" className={styles.primaryButton} onClick={() => setIsModalOpen(true)} disabled={areas.length === 0}>+ Nova iniciativa</button>}
      </header>

      {error && <p role="alert" className={styles.detailNote}>{error}</p>}
      <nav className={styles.filterBar} aria-label="Filtrar iniciativas">
        {filters.map((item) => <button key={item} type="button" className={filter === item ? styles.activeFilter : ""} onClick={() => setFilter(item)}>{item}<b>{item === "Todas" ? initiativeItems.length : totalByStatus(item as InitiativeStatus)}</b></button>)}
      </nav>

      <div className={styles.contentGrid}>
        <div>
          <div className={styles.summaryGrid}>{[["Total", initiativeItems.length], ["Em andamento", totalByStatus("Em andamento")], ["Planejadas", totalByStatus("Planejada")], ["Concluídas", totalByStatus("Concluída")], ["Canceladas", totalByStatus("Cancelada")]].map(([label, count]) => <div key={label} className={styles.summaryCard}><strong>{count}</strong><span>{label}</span><small>iniciativas</small></div>)}</div>
          <div className={styles.initiativeList}>{visibleInitiatives.map((initiative) => <div key={initiative.id} role="button" tabIndex={0} className={`${styles.initiativeRow} ${selected?.id === initiative.id ? styles.selectedRow : ""}`} onClick={() => setSelectedId(initiative.id)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") setSelectedId(initiative.id); }}><div className={styles.titleCell}><strong>{initiative.title}</strong><small>{initiative.area}</small></div><span>{initiative.owner}</span><span>{formatDate(initiative.start)}</span><span>{formatDate(initiative.end)}</span>{canManage ? <select aria-label={`Situação de ${initiative.title}`} className={`${styles.statusSelect} ${statusClass(initiative.status)}`} value={initiative.status} onClick={(event) => event.stopPropagation()} onChange={(event) => void updateStatus(initiative.id, event.target.value as InitiativeStatus)}>{filters.slice(1).map((option) => <option key={option} value={option}>{option}</option>)}</select> : <span>{initiative.status}</span>}</div>)}</div>
          {initiativeItems.length === 0 && <p className={styles.detailNote}>Nenhuma iniciativa cadastrada para esta organização.</p>}
        </div>
        {selected ? (
          <aside className={styles.detailCard}><p className={styles.detailEyebrow}>Detalhes da iniciativa selecionada</p><h2>{selected.title}</h2><div className={styles.detailMeta}><span>Responsável<strong>{selected.owner}</strong></span><span>Cronograma<strong>{formatDate(selected.start)} — {formatDate(selected.end)}</strong></span><span>Status{canManage ? <select aria-label={`Situação de ${selected.title}`} className={`${styles.statusSelect} ${statusClass(selected.status)}`} value={selected.status} onChange={(event) => void updateStatus(selected.id, event.target.value as InitiativeStatus)}>{filters.slice(1).map((option) => <option key={option} value={option}>{option}</option>)}</select> : <strong>{selected.status}</strong>}</span></div><h3>Tarefas</h3><ul>{selected.tasks.map((task, index) => <li key={`${selected.id}-${index}`}><span />{task}</li>)}</ul><div className={styles.detailNote}>{canManage ? "As alterações são salvas no backend e ficam visíveis para a organização." : "Seu perfil pode consultar, mas não alterar, esta iniciativa."}</div></aside>
        ) : (
          <aside className={styles.detailCard}><p className={styles.detailNote}>Selecione uma iniciativa para consultar os detalhes.</p></aside>
        )}
      </div>
      {canManage && isModalOpen && <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsModalOpen(false); }}>
        <form className={styles.modal} onSubmit={addInitiative} role="dialog" aria-modal="true" aria-labelledby="new-initiative-title">
          <header className={styles.modalHeader}><div><p className={styles.detailEyebrow}>Plano de ação</p><h2 id="new-initiative-title">Nova iniciativa</h2><p>Cadastre uma iniciativa para acompanhar no roadmap.</p></div><button type="button" className={styles.closeButton} aria-label="Fechar" onClick={() => setIsModalOpen(false)}>×</button></header>
          <div className={styles.modalFields}>
            <label className={styles.modalFieldWide}>Nome da iniciativa *<input name="title" required autoFocus placeholder="Ex.: Implantar catálogo de dados" /></label>
            <label>Responsável *<input name="owner" required placeholder="Nome do responsável" /></label>
            <label>Área *<select name="area_id" required defaultValue=""><option value="" disabled>Selecione uma área</option>{areas.map((area) => <option key={area.id} value={area.id}>{area.name}</option>)}</select></label>
            <label>Status<select name="status" defaultValue="Planejada"><option>Planejada</option><option>Em andamento</option><option>Concluída</option><option>Cancelada</option></select></label>
            <label>Início<input name="start" type="date" required /></label>
            <label>Fim<input name="end" type="date" required /></label>
            <label className={styles.modalFieldWide}>Tarefas <span className={styles.fieldHint}>uma por linha</span><textarea name="tasks" rows={3} placeholder="Ex.: Mapear dados críticos&#10;Validar responsáveis" /></label>
          </div>
          <footer className={styles.modalFooter}><button type="button" className={styles.cancelButton} onClick={() => setIsModalOpen(false)}>Cancelar</button><button type="submit" className={styles.saveButton} disabled={isSaving}>{isSaving ? "Salvando..." : "Cadastrar iniciativa"}</button></footer>
        </form>
      </div>}
    </section>
  );
}
