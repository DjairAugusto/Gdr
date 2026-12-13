"use client";

import { useState, type DragEvent } from "react";

import { saveQuestionnaire } from "@/app/actions/governance";
import type { QuestionData, QuestionnaireData } from "@/lib/governance";

import styles from "./questionnaires.module.css";

type QuestionDraft = Omit<QuestionData, "id"> & { id?: number };

const scaleLabels = ["Inexistente", "Inicial", "Em definição", "Gerenciado", "Otimizado"];

function PlusIcon() { return <span aria-hidden="true">+</span>; }
function CloseIcon() { return <span aria-hidden="true">×</span>; }
function EditIcon() { return <span aria-hidden="true">✎</span>; }
function DeleteIcon() { return <span aria-hidden="true">▣</span>; }

export function QuestionnairesScreen({ initialData, canManage }: { initialData: QuestionnaireData; canManage: boolean }) {
  const [data, setData] = useState(initialData);
  const [areaId, setAreaId] = useState(initialData.areas[0]?.id ?? 0);
  const [questions, setQuestions] = useState<QuestionDraft[]>(
    initialData.questionnaires.find((item) => item.area_id === initialData.areas[0]?.id)?.questions ?? [],
  );
  const [selectedId, setSelectedId] = useState<number | null>(questions[0]?.id ?? null);
  const [modal, setModal] = useState<"new" | "edit" | null>(null);
  const [draft, setDraft] = useState("");
  const [required, setRequired] = useState(true);
  const [dimensionId, setDimensionId] = useState(initialData.dimensions[0]?.id ?? 0);
  const [saved, setSaved] = useState(true);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [draggedId, setDraggedId] = useState<number | null>(null);

  const selectedQuestion = questions.find((question) => question.id === selectedId);
  const questionnaire = data.questionnaires.find((item) => item.area_id === areaId);
  const area = data.areas.find((item) => item.id === areaId);

  function changeArea(nextAreaId: number) {
    const nextQuestions = data.questionnaires.find((item) => item.area_id === nextAreaId)?.questions ?? [];
    setAreaId(nextAreaId);
    setQuestions(nextQuestions);
    setSelectedId(nextQuestions[0]?.id ?? null);
    setDimensionId(data.dimensions[0]?.id ?? 0);
    setSaved(true);
    setError("");
  }

  function openNew() {
    setDraft("");
    setRequired(true);
    setDimensionId(data.dimensions[0]?.id ?? 0);
    setModal("new");
  }

  function openEdit(question: QuestionDraft) {
    setSelectedId(question.id ?? null);
    setDraft(question.text);
    setRequired(question.required);
    setDimensionId(question.dimension_id);
    setModal("edit");
  }

  function saveQuestion() {
    const text = draft.trim();
    if (!text || !dimensionId) return;

    if (modal === "new") {
      const nextId = Math.min(0, ...questions.map((question) => question.id ?? 0)) - 1;
      setQuestions((current) => [...current, { id: nextId, text, required, dimension_id: dimensionId }]);
      setSelectedId(nextId);
    } else {
      setQuestions((current) => current.map((question) => question.id === selectedId
        ? { ...question, text, required, dimension_id: dimensionId }
        : question));
    }
    setSaved(false);
    setError("");
    setModal(null);
  }

  function deleteQuestion(questionId: number) {
    setQuestions((current) => current.filter((question) => question.id !== questionId));
    setSelectedId((current) => current === questionId
      ? (questions.find((question) => question.id !== questionId)?.id ?? null)
      : current);
    setSaved(false);
  }

  function startDragging(event: DragEvent<HTMLDivElement>, questionId: number) {
    setDraggedId(questionId);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(questionId));
  }

  function dropQuestion(event: DragEvent<HTMLDivElement>, targetId: number) {
    event.preventDefault();
    const sourceId = Number(event.dataTransfer.getData("text/plain")) || draggedId;

    if (sourceId === null || sourceId === targetId) {
      setDraggedId(null);
      return;
    }

    setQuestions((current) => {
      const sourceIndex = current.findIndex((question) => question.id === sourceId);
      const targetIndex = current.findIndex((question) => question.id === targetId);
      if (sourceIndex < 0 || targetIndex < 0) return current;
      const next = [...current];
      const [movedQuestion] = next.splice(sourceIndex, 1);
      next.splice(targetIndex, 0, movedQuestion);
      return next;
    });
    setSaved(false);
    setDraggedId(null);
  }

  async function persistQuestionnaire() {
    if (!areaId) {
      setError("Cadastre uma área antes de configurar o questionário.");
      return;
    }

    setIsSaving(true);
    setError("");
    const result = await saveQuestionnaire(questionnaire?.id ?? null, areaId, questions);
    setIsSaving(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    setData((current) => ({
      ...current,
      questionnaires: [
        ...current.questionnaires.filter((item) => item.area_id !== areaId),
        result.data,
      ],
    }));
    setQuestions(result.data.questions);
    setSelectedId(result.data.questions[0]?.id ?? null);
    setSaved(true);
  }

  function cancelChanges() {
    const persistedQuestions = data.questionnaires.find((item) => item.area_id === areaId)?.questions ?? [];
    setQuestions(persistedQuestions);
    setSelectedId(persistedQuestions[0]?.id ?? null);
    setSaved(true);
    setError("");
  }

  return (
    <section className={styles.page} aria-label="Questionários por área">
      <header className={styles.pageHeader}>
        <div>
          <p className={styles.eyebrow}>Etapa 0 · Administração</p>
          <h1>Questionários por área</h1>
          <p className={styles.description}>Cadastre, organize e gerencie as perguntas que compõem o questionário de cada área. As alterações permanecem em rascunho até o salvamento.</p>
        </div>
        <span className={styles.sectionTag}>Administração</span>
      </header>

      <article className={styles.summaryCard}>
        <div className={styles.summaryIntro}><h2>Questionário da área</h2><p>Selecione a área responsável antes de organizar as perguntas.</p></div>
        <label className={styles.areaField}>Área
          <select value={areaId} onChange={(event) => changeArea(Number(event.target.value))} disabled={data.areas.length === 0}>
            {data.areas.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <div className={styles.summaryStatus}><span>Status</span><strong>{questions.length} perguntas cadastradas</strong><small>{area?.name ?? "Nenhuma área disponível"}</small></div>
        <span className={styles.draftTag}>{canManage ? (saved ? "Salvo" : "Rascunho") : "Leitura"}</span>
      </article>

      <article className={styles.questionsCard}>
        <div className={styles.cardHeader}><div><h2>Perguntas do questionário</h2><p>Escala fixa de maturidade · 5 opções</p></div>{canManage && <button type="button" className={styles.outlineButton} onClick={openNew} disabled={!areaId || data.dimensions.length === 0}><PlusIcon /> Nova pergunta</button>}</div>
        <div className={styles.questionList}>
          {questions.map((question, index) => <div key={question.id} draggable={canManage} className={`${styles.questionRow} ${selectedId === question.id ? styles.questionSelected : ""} ${draggedId === question.id ? styles.questionDragging : ""}`} onClick={() => setSelectedId(question.id ?? null)} onDragStart={(event) => canManage && question.id !== undefined && startDragging(event, question.id)} onDragOver={(event) => canManage && event.preventDefault()} onDrop={(event) => canManage && question.id !== undefined && dropQuestion(event, question.id)} onDragEnd={() => setDraggedId(null)}>
            <span className={styles.dragHandle} title={canManage ? "Arraste para reordenar" : undefined} aria-label={canManage ? "Arraste para reordenar" : undefined}>{canManage ? "⁙" : ""}</span><span className={styles.number}>{index + 1}</span><div className={styles.questionCopy}><strong>{question.text}</strong><span>{data.dimensions.find((item) => item.id === question.dimension_id)?.name ?? "Dimensão"} · escala de maturidade {question.required && <b>Obrigatória</b>}</span></div>{canManage && <div className={styles.questionActions}><button type="button" aria-label={`Editar pergunta ${index + 1}`} onClick={(event) => { event.stopPropagation(); openEdit(question); }}><EditIcon /></button><button type="button" aria-label={`Excluir pergunta ${index + 1}`} onClick={(event) => { event.stopPropagation(); question.id !== undefined && deleteQuestion(question.id); }}><DeleteIcon /></button></div>}
          </div>)}
          {questions.length === 0 && <p className={styles.infoNote}>Ainda não há perguntas neste questionário.</p>}
        </div>
        <p className={styles.infoNote}>ⓘ &nbsp; A ordem acima será usada no preenchimento do diagnóstico.</p>
      </article>

      {error && <p role="alert" className={styles.infoNote}>{error}</p>}
      <footer className={styles.saveBar}><div><span className={styles.successIcon}>{canManage ? (saved ? "✓" : "!") : "✓"}</span><div><strong>{canManage ? (saved ? "Alterações salvas no backend" : "Alterações não salvas") : "Questionário em modo de leitura"}</strong><small>Todas as perguntas usam uma dimensão e a escala fixa de maturidade.</small></div></div>{canManage ? <><button type="button" className={styles.cancelButton} onClick={cancelChanges} disabled={saved || isSaving}>Cancelar</button><button type="button" className={styles.saveButton} onClick={persistQuestionnaire} disabled={(saved && Boolean(questionnaire)) || isSaving}>{isSaving ? "Salvando..." : "▣  Salvar questionário"}</button></> : <small>Seu perfil pode consultar, mas não alterar, este questionário.</small>}</footer>

      {canManage && modal && <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null); }}><div className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="question-modal-title"><header className={styles.modalHeader}><div><span className={styles.modalIcon}>{modal === "new" ? <PlusIcon /> : <EditIcon />}</span><div><h2 id="question-modal-title">{modal === "new" ? "Nova pergunta" : "Editar pergunta"}</h2><p>{modal === "new" ? "Adicione uma pergunta ao questionário da área selecionada." : "Atualize o enunciado, a dimensão e a obrigatoriedade."}</p></div></div><button type="button" className={styles.closeButton} aria-label="Fechar" onClick={() => setModal(null)}><CloseIcon /></button></header>
          {modal === "new" && <div className={styles.selectedArea}><span>Área selecionada</span><strong>◉ &nbsp; {area?.name}</strong><b>Selecionada</b></div>}
          <label className={styles.textareaLabel}>Enunciado da pergunta <span>Obrigatório</span><textarea maxLength={280} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Digite o enunciado da pergunta..." autoFocus /><small>{draft.length}/280</small></label>
          <label className={styles.textareaLabel}>Dimensão<select value={dimensionId} onChange={(event) => setDimensionId(Number(event.target.value))}>{data.dimensions.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          {modal === "new" && <div className={styles.responseType}><span>Tipo de resposta</span><strong>Escala fixa de maturidade</strong><b>⌕ Não editável</b><div className={styles.scaleGrid}>{scaleLabels.map((label, index) => <span key={label}><i>{index + 1}</i>{label}</span>)}</div></div>}
          <label className={styles.requiredToggle}><span><strong>✦ &nbsp; Resposta obrigatória</strong><small>{required ? "O diagnóstico solicitará uma resposta para esta pergunta." : "Esta pergunta poderá ser pulada no diagnóstico."}</small></span><input type="checkbox" checked={required} onChange={(event) => setRequired(event.target.checked)} /></label>
          <footer className={styles.modalFooter}>{modal === "new" ? <span>A pergunta será adicionada ao final da lista.</span> : <button type="button" className={styles.deleteButton} onClick={() => { if (selectedQuestion?.id !== undefined) deleteQuestion(selectedQuestion.id); setModal(null); }}>Excluir pergunta</button>}<button type="button" className={styles.cancelButton} onClick={() => setModal(null)}>Cancelar</button><button type="button" className={styles.saveButton} onClick={saveQuestion}>{modal === "new" ? <><PlusIcon /> Adicionar pergunta</> : "✓  Salvar alterações"}</button></footer>
        </div></div>}
    </section>
  );
}
