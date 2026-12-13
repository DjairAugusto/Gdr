"use client";

import { useState, type FormEvent } from "react";

import { deleteAiSystem, loadAiSystems, saveAiSystem } from "@/app/actions/governance";
import type { AiManagementData, AiSystemData, AiSystemSave } from "@/lib/governance";

import styles from "../management.module.css";

const riskLabels = ["Baixo", "Medio", "Alto", "Critico"] as const;
const statuses = ["Em Avaliacao", "Aprovado", "Restrito", "Descontinuado"] as const;

export function AiScreen({ initialData, canManage }: { initialData: AiManagementData; canManage: boolean }) {
  const [data, setData] = useState(initialData);
  const [editing, setEditing] = useState<AiSystemData | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  function closeForm() {
    setEditing(null);
    setIsCreating(false);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const sourceIds = form.getAll("data_source_ids").map(Number).filter((value) => Number.isInteger(value) && value > 0);
    const riskLevel = riskLabels.find((risk) => risk === String(form.get("risk_level")));
    const status = statuses.find((value) => value === String(form.get("status")));
    if (!riskLevel || !status) {
      setError("Selecione um nível de risco e um status válidos.");
      return;
    }

    const payload: AiSystemSave = {
      name: String(form.get("name") ?? "").trim(),
      version: String(form.get("version") ?? "").trim() || null,
      type: String(form.get("type") ?? "").trim(),
      stage: String(form.get("stage") ?? "").trim(),
      technical_owner: String(form.get("technical_owner") ?? "").trim(),
      area_id: Number(form.get("area_id")),
      purpose: String(form.get("purpose") ?? "").trim(),
      data_source_ids: sourceIds,
      uses_personal_data: form.get("uses_personal_data") === "on",
      risk_level: riskLevel,
      risks_controls: String(form.get("risks_controls") ?? "").trim(),
      status,
    };

    setIsSaving(true);
    setError("");
    const result = await saveAiSystem(editing?.id ?? null, payload);
    if (!result.ok) {
      setIsSaving(false);
      setError(result.error);
      return;
    }

    const refreshed = await loadAiSystems();
    setIsSaving(false);
    if (!refreshed.ok) {
      setError(refreshed.error);
      return;
    }
    setData(refreshed.data);
    closeForm();
  }

  async function remove(system: AiSystemData) {
    if (!window.confirm(`Excluir o modelo ${system.name}?`)) return;
    const result = await deleteAiSystem(system.id);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setData((current) => ({ ...current, systems: current.systems.filter((item) => item.id !== system.id) }));
  }

  return (
    <section className={styles.page} aria-label="Governança de inteligência artificial">
      <header className={styles.header}>
        <div><p className={styles.eyebrow}>Etapa 6 · Governança de IA</p><h1>Modelos e sistemas de IA</h1><p className={styles.description}>Registre responsáveis, finalidade, fontes de dados e avaliação de risco para cada sistema de inteligência artificial.</p></div>
        {canManage && <button type="button" className={styles.primary} onClick={() => { setEditing(null); setIsCreating(true); }} disabled={!data.areas.length}>+ Cadastrar modelo</button>}
      </header>
      {error && <p className={styles.alert} role="alert">{error}</p>}
      <div className={styles.card}>
        {data.systems.length ? <table className={styles.table}>
          <thead><tr><th>Modelo</th><th>Tipo / estágio</th><th>Área</th><th>Risco</th><th>Status</th><th>Ações</th></tr></thead>
          <tbody>{data.systems.map((system) => <tr key={system.id}>
            <td><strong>{system.name}</strong><br />v{system.version || "—"} · {system.technical_owner}</td><td>{system.type}<br />{system.stage}</td><td>{system.area ?? "Área removida"}</td><td>{system.risk_level}{system.uses_personal_data ? " · Dados pessoais" : ""}</td><td>{system.status}</td>
            <td>{canManage && <div className={styles.inlineActions}><button type="button" className={styles.quiet} onClick={() => { setEditing(system); setIsCreating(true); }}>Editar</button><button type="button" className={styles.quiet} onClick={() => void remove(system)}>Excluir</button></div>}</td>
          </tr>)}</tbody>
        </table> : <p className={styles.empty}>Nenhum sistema de IA cadastrado para esta organização.</p>}
      </div>
      {canManage && isCreating && <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeForm(); }}>
        <form className={styles.modal} onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="ai-form-title">
          <header className={styles.modalHeader}><div><h2 id="ai-form-title">{editing ? "Editar modelo de IA" : "Cadastrar modelo de IA"}</h2><p>Os campos obrigatórios e a avaliação de risco serão persistidos no backend.</p></div><button type="button" className={styles.close} onClick={closeForm} aria-label="Fechar">×</button></header>
          <div className={styles.formGrid}>
            <label className={`${styles.field} ${styles.wide}`}>Nome do modelo *<input name="name" required defaultValue={editing?.name ?? ""} placeholder="Ex.: Previsão de inadimplência" /></label>
            <label className={styles.field}>Versão<input name="version" defaultValue={editing?.version ?? ""} /></label>
            <label className={styles.field}>Tipo de modelo *<input name="type" required defaultValue={editing?.type ?? ""} placeholder="Ex.: classificação" /></label>
            <label className={styles.field}>Estágio do modelo *<select name="stage" required defaultValue={editing?.stage ?? "Em desenvolvimento"}><option>Em desenvolvimento</option><option>Em validação</option><option>Em produção</option><option>Descontinuado</option></select></label>
            <label className={styles.field}>Responsável técnico *<input name="technical_owner" required defaultValue={editing?.technical_owner ?? ""} /></label>
            <label className={styles.field}>Área de aplicação *<select name="area_id" required defaultValue={editing?.area_id ?? ""}><option value="" disabled>Selecione uma área</option>{data.areas.map((area) => <option key={area.id} value={area.id}>{area.nome}</option>)}</select></label>
            <label className={`${styles.field} ${styles.wide}`}>Finalidade e caso de uso *<textarea name="purpose" required defaultValue={editing?.purpose ?? ""} /></label>
            <label className={`${styles.field} ${styles.wide}`}>Fontes de dados do catálogo<select name="data_source_ids" multiple defaultValue={editing?.data_source_ids.map(String) ?? []}>{data.assets.map((asset) => <option key={asset.id} value={asset.id}>{asset.name ?? "Ativo sem nome"} · {asset.area ?? "—"} / {asset.domain ?? "—"}</option>)}</select><small>Use Ctrl (Windows) para selecionar mais de uma fonte.</small></label>
            <label className={styles.field}>Nível de risco *<select name="risk_level" required defaultValue={editing?.risk_level ?? "Medio"}>{riskLabels.map((risk) => <option key={risk} value={risk}>{risk}</option>)}</select></label>
            <label className={styles.field}>Status *<select name="status" required defaultValue={editing?.status ?? "Em Avaliacao"}>{statuses.map((status) => <option key={status} value={status}>{status}</option>)}</select></label>
            <label className={`${styles.check} ${styles.wide}`}><input name="uses_personal_data" type="checkbox" defaultChecked={editing?.uses_personal_data ?? false} /> Usa dados pessoais</label>
            <label className={`${styles.field} ${styles.wide}`}>Riscos identificados e medidas de controle *<textarea name="risks_controls" required defaultValue={editing?.risks_controls ?? ""} /></label>
          </div>
          <footer className={styles.modalFooter}><button type="button" className={styles.secondary} onClick={closeForm}>Cancelar</button><button type="submit" className={styles.primary} disabled={isSaving}>{isSaving ? "Salvando..." : "Salvar modelo"}</button></footer>
        </form>
      </div>}
    </section>
  );
}
