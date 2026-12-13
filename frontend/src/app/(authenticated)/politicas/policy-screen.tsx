"use client";

import { useState, type FormEvent } from "react";

import { changePolicy, loadPolicies, loadPolicyHistory } from "@/app/actions/governance";
import type { PolicyData, PolicyHistoryData } from "@/lib/governance";

import styles from "../management.module.css";

type WorkflowDialog = "return" | "version" | null;

function statusLabel(status: PolicyData["status"]) {
  return status === "Em Revisao" ? "Em revisão" : status;
}

export function PolicyScreen({
  initialPolicies,
  canManage,
  canReview,
}: {
  initialPolicies: PolicyData[];
  canManage: boolean;
  canReview: boolean;
}) {
  const [policies, setPolicies] = useState(initialPolicies);
  const [selectedId, setSelectedId] = useState<number | null>(initialPolicies[0]?.id ?? null);
  const [editing, setEditing] = useState<PolicyData | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [workflowDialog, setWorkflowDialog] = useState<WorkflowDialog>(null);
  const [workflowText, setWorkflowText] = useState("");
  const [history, setHistory] = useState<PolicyHistoryData | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("Todas");
  const selected = policies.find((policy) => policy.id === selectedId);
  const visiblePolicies = filter === "Todas" ? policies : policies.filter((policy) => policy.status === filter);
  const counts = {
    draft: policies.filter((policy) => policy.status === "Rascunho").length,
    review: policies.filter((policy) => policy.status === "Em Revisao").length,
    published: policies.filter((policy) => policy.status === "Publicada").length,
  };

  function startCreate() {
    setEditing(null);
    setIsCreating(true);
    setError("");
  }

  function startEdit(policy: PolicyData) {
    setEditing(policy);
    setIsCreating(true);
    setError("");
  }

  async function submitPolicy(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    if (formData.get("format") === "arquivo" && !formData.get("document") && !editing?.has_file) {
      setError("Anexe o documento para salvar a política neste formato.");
      return;
    }

    setIsSaving(true);
    setError("");
    const result = await changePolicy({
      kind: "save",
      id: editing?.id,
      data: formData,
    });
    setIsSaving(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    const refreshed = await loadPolicies();
    if (!refreshed.ok) {
      setError(refreshed.error);
      return;
    }
    setPolicies(refreshed.data);
    setSelectedId(result.data.id);
    setIsCreating(false);
  }

  async function transition(kind: "send-review" | "approve") {
    if (!selected) return;
    setIsSaving(true);
    setError("");
    const result = await changePolicy({ kind, id: selected.id });
    setIsSaving(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setPolicies((current) => current.map((policy) => policy.id === result.data.id ? result.data : policy));
  }

  async function confirmWorkflow() {
    if (!selected || !workflowDialog || !workflowText.trim()) return;
    setIsSaving(true);
    setError("");
    const result = await changePolicy(workflowDialog === "return"
      ? { kind: "return", id: selected.id, comment: workflowText.trim() }
      : { kind: "new-version", id: selected.id, reason: workflowText.trim() });
    setIsSaving(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setPolicies((current) => current.map((policy) => policy.id === result.data.id ? result.data : policy));
    setWorkflowDialog(null);
    setWorkflowText("");
  }

  async function showHistory(policyId: number) {
    const result = await loadPolicyHistory(policyId);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setHistory(result.data);
  }

  return (
    <section className={styles.page} aria-label="Políticas, padrões e fluxo de aprovação">
      <header className={styles.header}>
        <div><p className={styles.eyebrow}>Etapa 4 · Controles</p><h1>Políticas, padrões e fluxo de aprovação</h1><p className={styles.description}>Crie rascunhos, envie para análise, aprove publicações e acompanhe versões e histórico da organização.</p></div>
        {canManage && <button type="button" className={styles.primary} onClick={startCreate}>+ Nova política</button>}
      </header>
      {error && <p className={styles.alert} role="alert">{error}</p>}
      <div className={styles.toolbar + " " + styles.card}>
        <span>{counts.draft} rascunhos</span><span>{counts.review} em aprovação</span><span>{counts.published} vigentes</span>
        <label>Exibir<select value={filter} onChange={(event) => setFilter(event.target.value)}><option>Todas</option><option>Rascunho</option><option>Em Revisao</option><option>Publicada</option><option>Obsoleta</option></select></label>
      </div>
      <div className={styles.card}>
        {visiblePolicies.length ? <table className={styles.table}>
          <thead><tr><th>Política</th><th>Versão</th><th>Status</th><th>Responsável</th><th>Atualizada</th><th>Ações</th></tr></thead>
          <tbody>{visiblePolicies.map((policy) => <tr key={policy.id} onClick={() => setSelectedId(policy.id)}>
            <td><strong>{policy.name}</strong><br />{policy.description}</td><td>{policy.version}</td><td>{statusLabel(policy.status)}</td><td>{policy.author ?? policy.responsible}</td><td>{new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" }).format(new Date(policy.updated_at))}</td>
            <td><div className={styles.inlineActions}><button type="button" className={styles.quiet} onClick={(event) => { event.stopPropagation(); setSelectedId(policy.id); }}>Detalhes</button><button type="button" className={styles.quiet} onClick={(event) => { event.stopPropagation(); void showHistory(policy.id); }}>Histórico</button></div></td>
          </tr>)}</tbody>
        </table> : <p className={styles.empty}>Nenhuma política cadastrada para esta organização.</p>}
      </div>
      {selected && <aside className={`${styles.card} ${styles.detail}`}>
        <div className={styles.detailHeading}><div><p className={styles.eyebrow}>Detalhes da política</p><h2>{selected.name} · v{selected.version}</h2><p>{statusLabel(selected.status)} · responsável: {selected.responsible}</p></div>
          {canManage && selected.status === "Rascunho" && <button type="button" className={styles.secondary} onClick={() => startEdit(selected)}>Editar rascunho</button>}
        </div>
        <div className={styles.policyDetails}><p><strong>Objetivo</strong>{selected.objective}</p><p><strong>Escopo</strong>{selected.scope}</p><p><strong>Descrição</strong>{selected.description}</p><p><strong>Conteúdo do documento</strong>{selected.format === "texto" ? selected.content : selected.has_file ? <a href={`/api/policies/${selected.id}/file`} target="_blank" rel="noreferrer">Baixar documento</a> : "Documento não anexado"}</p>{selected.review_comment && <p><strong>Última observação de revisão</strong>{selected.review_comment}</p>}</div>
        <div className={styles.inlineActions}>
          {canManage && selected.status === "Rascunho" && <button type="button" className={styles.primary} disabled={isSaving} onClick={() => void transition("send-review")}>Enviar para análise</button>}
          {canReview && selected.status === "Em Revisao" && <><button type="button" className={styles.secondary} disabled={isSaving} onClick={() => setWorkflowDialog("return")}>Devolver para ajustes</button><button type="button" className={styles.primary} disabled={isSaving} onClick={() => void transition("approve")}>Aprovar e publicar</button></>}
          {canManage && selected.status === "Publicada" && <button type="button" className={styles.secondary} onClick={() => { setWorkflowText(""); setWorkflowDialog("version"); }}>Criar nova versão</button>}
        </div>
      </aside>}
      {canManage && isCreating && <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsCreating(false); }}>
        <form className={styles.modal} onSubmit={submitPolicy} role="dialog" aria-modal="true" aria-labelledby="policy-form-title">
          <header className={styles.modalHeader}><div><h2 id="policy-form-title">{editing ? "Editar rascunho" : "Nova política"}</h2><p>Preencha os dados e salve como rascunho antes de enviar para análise.</p></div><button type="button" className={styles.close} onClick={() => setIsCreating(false)} aria-label="Fechar">×</button></header>
          <div className={styles.formGrid}>
            <label className={`${styles.field} ${styles.wide}`}>Nome da política<input name="name" required defaultValue={editing?.name ?? ""} /></label>
            <label className={styles.field}>Versão<input name="version" required defaultValue={editing?.version ?? "1.0"} /></label>
            <label className={styles.field}>Formato do documento<select name="format" defaultValue={editing?.format ?? "texto"}><option value="texto">Escrever documento</option><option value="arquivo">Anexar documento</option></select></label>
            <label className={`${styles.field} ${styles.wide}`}>Descrição<input name="description" required defaultValue={editing?.description ?? ""} /></label>
            <label className={styles.field}>Responsável pelo documento<input name="responsible" required defaultValue={editing?.responsible ?? ""} /></label>
            <label className={styles.field}>Aprovador autorizado<input name="approver" required defaultValue={editing?.approver ?? ""} placeholder="Nome ou e-mail" /></label>
            <label className={`${styles.field} ${styles.wide}`}>Objetivo<textarea name="objective" required defaultValue={editing?.objective ?? ""} /></label>
            <label className={`${styles.field} ${styles.wide}`}>Escopo<textarea name="scope" required defaultValue={editing?.scope ?? ""} /></label>
            {(!editing || editing.format === "texto") && <label className={`${styles.field} ${styles.wide}`}>Conteúdo do documento<textarea name="content" defaultValue={editing?.content ?? ""} /></label>}
            <label className={`${styles.field} ${styles.wide}`}>Arquivo{editing?.has_file && <small>Há um documento salvo. Selecione outro para substituí-lo.</small>}<input name="document" type="file" /></label>
          </div>
          <footer className={styles.modalFooter}><button type="button" className={styles.secondary} onClick={() => setIsCreating(false)}>Cancelar</button><button type="submit" className={styles.primary} disabled={isSaving}>{isSaving ? "Salvando..." : "Salvar rascunho"}</button></footer>
        </form>
      </div>}
      {workflowDialog && ((workflowDialog === "return" && canReview) || (workflowDialog === "version" && canManage)) && <div className={styles.modalBackdrop} role="presentation"><div className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="policy-workflow-title"><header className={styles.modalHeader}><div><h2 id="policy-workflow-title">{workflowDialog === "return" ? "Devolver para ajustes" : "Criar nova versão"}</h2><p>{workflowDialog === "return" ? "Registre a observação que será exibida ao responsável." : "Informe o motivo para abrir um novo rascunho; a versão vigente será preservada."}</p></div></header><form onSubmit={(event) => { event.preventDefault(); void confirmWorkflow(); }}><div className={styles.formGrid}><label className={`${styles.field} ${styles.wide}`}>{workflowDialog === "return" ? "Observação" : "Motivo"}<textarea autoFocus required value={workflowText} onChange={(event) => setWorkflowText(event.target.value)} /></label></div><footer className={styles.modalFooter}><button type="button" className={styles.secondary} onClick={() => setWorkflowDialog(null)}>Cancelar</button><button type="submit" className={styles.primary} disabled={isSaving}>{isSaving ? "Salvando..." : "Confirmar"}</button></footer></form></div></div>}
      {history && <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setHistory(null); }}><div className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="policy-history-title"><header className={styles.modalHeader}><div><h2 id="policy-history-title">Histórico de versões</h2><p>Versões e respectivos responsáveis, registradas no backend.</p></div><button type="button" className={styles.close} onClick={() => setHistory(null)} aria-label="Fechar">×</button></header>{history.length ? <table className={styles.table}><thead><tr><th>Versão</th><th>Data</th><th>Responsável</th></tr></thead><tbody>{history.map((item) => <tr key={item.id}><td>{item.version}</td><td>{new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" }).format(new Date(item.created_at))}</td><td>{item.user ?? "Usuário removido"}</td></tr>)}</tbody></table> : <p className={styles.empty}>Nenhuma versão foi registrada ainda.</p>}</div></div>}
    </section>
  );
}
