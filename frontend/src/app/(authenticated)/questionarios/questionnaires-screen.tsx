"use client";

import { useState, type DragEvent } from "react";

import styles from "./questionnaires.module.css";

type Question = { id: number; text: string; required: boolean };

const areas = ["Privacidade e LGPD", "Governança de Dados", "Tecnologia da Informação"];
const initialQuestions: Question[] = [
  { id: 1, text: "Qual é o nível de formalização do programa de privacidade?", required: true },
  { id: 2, text: "Existe um encarregado de dados formalmente designado?", required: true },
  { id: 3, text: "Quais processos utilizam dados pessoais sensíveis?", required: false },
  { id: 4, text: "Com que frequência os controles de privacidade são revisados?", required: false },
];

const scaleLabels = ["Inexistente", "Inicial", "Em definição", "Gerenciado", "Otimizado"];

function PlusIcon() { return <span aria-hidden="true">+</span>; }
function CloseIcon() { return <span aria-hidden="true">×</span>; }
function EditIcon() { return <span aria-hidden="true">✎</span>; }
function DeleteIcon() { return <span aria-hidden="true">▣</span>; }

export function QuestionnairesScreen() {
  const [area, setArea] = useState(areas[0]);
  const [questions, setQuestions] = useState(initialQuestions);
  const [selectedId, setSelectedId] = useState(1);
  const [modal, setModal] = useState<"new" | "edit" | null>(null);
  const [draft, setDraft] = useState("");
  const [required, setRequired] = useState(true);
  const [saved, setSaved] = useState(false);
  const [draggedId, setDraggedId] = useState<number | null>(null);

  const selectedQuestion = questions.find((question) => question.id === selectedId);

  function openNew() {
    setDraft("");
    setRequired(true);
    setModal("new");
  }

  function openEdit(question: Question) {
    setSelectedId(question.id);
    setDraft(question.text);
    setRequired(question.required);
    setModal("edit");
  }

  function saveQuestion() {
    const text = draft.trim();
    if (!text) return;

    if (modal === "new") {
      const nextId = Math.max(0, ...questions.map((question) => question.id)) + 1;
      setQuestions((current) => [...current, { id: nextId, text, required }]);
      setSelectedId(nextId);
    } else {
      setQuestions((current) => current.map((question) => question.id === selectedId ? { ...question, text, required } : question));
    }
    setSaved(false);
    setModal(null);
  }

  function deleteQuestion(questionId: number) {
    setQuestions((current) => current.filter((question) => question.id !== questionId));
    setSelectedId((current) => current === questionId ? (questions.find((question) => question.id !== questionId)?.id ?? 0) : current);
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
        <label className={styles.areaField}>Área<select value={area} onChange={(event) => setArea(event.target.value)}>{areas.map((item) => <option key={item}>{item}</option>)}</select></label>
        <div className={styles.summaryStatus}><span>Status</span><strong>{questions.length} perguntas cadastradas</strong><small>Atualizado hoje, às 10:42</small></div>
        <span className={styles.draftTag}>Rascunho</span>
      </article>

      <article className={styles.questionsCard}>
        <div className={styles.cardHeader}><div><h2>Perguntas do questionário</h2><p>Escala fixa de maturidade · 5 opções</p></div><button type="button" className={styles.outlineButton} onClick={openNew}><PlusIcon /> Nova pergunta</button></div>
        <div className={styles.questionList}>
          {questions.map((question, index) => <div key={question.id} draggable className={`${styles.questionRow} ${selectedId === question.id ? styles.questionSelected : ""} ${draggedId === question.id ? styles.questionDragging : ""}`} onClick={() => setSelectedId(question.id)} onDragStart={(event) => startDragging(event, question.id)} onDragOver={(event) => event.preventDefault()} onDrop={(event) => dropQuestion(event, question.id)} onDragEnd={() => setDraggedId(null)}>
            <span className={styles.dragHandle} title="Arraste para reordenar" aria-label="Arraste para reordenar">⁙</span><span className={styles.number}>{index + 1}</span><div className={styles.questionCopy}><strong>{question.text}</strong><span>Escala de maturidade {question.required && <b>Obrigatória</b>}</span></div><div className={styles.questionActions}><button type="button" aria-label={`Editar pergunta ${index + 1}`} onClick={(event) => { event.stopPropagation(); openEdit(question); }}><EditIcon /></button><button type="button" aria-label={`Excluir pergunta ${index + 1}`} onClick={(event) => { event.stopPropagation(); deleteQuestion(question.id); }}><DeleteIcon /></button></div>
          </div>)}
        </div>
        <p className={styles.infoNote}>ⓘ &nbsp; A ordem acima será usada no preenchimento do diagnóstico.</p>
      </article>

      <footer className={styles.saveBar}><div><span className={styles.successIcon}>✓</span><div><strong>{saved ? "Todas as alterações foram aplicadas" : "Alterações não salvas"}</strong><small>Todas as perguntas já usam a escala fixa de maturidade.</small></div></div><button type="button" className={styles.cancelButton} onClick={() => setSaved(false)}>Cancelar</button><button type="button" className={styles.saveButton} onClick={() => setSaved(true)}>▣ &nbsp; Salvar questionário</button></footer>

      {modal && <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null); }}><div className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="question-modal-title"><header className={styles.modalHeader}><div><span className={styles.modalIcon}>{modal === "new" ? <PlusIcon /> : <EditIcon />}</span><div><h2 id="question-modal-title">{modal === "new" ? "Nova pergunta" : "Editar pergunta"}</h2><p>{modal === "new" ? "Adicione uma pergunta ao questionário da área selecionada." : "Atualize o enunciado e a obrigatoriedade da pergunta."}</p></div></div><button type="button" className={styles.closeButton} aria-label="Fechar" onClick={() => setModal(null)}><CloseIcon /></button></header>
          {modal === "new" && <div className={styles.selectedArea}><span>Área selecionada</span><strong>◉ &nbsp; {area}</strong><b>Selecionada</b></div>}
          <label className={styles.textareaLabel}>Enunciado da pergunta <span>Obrigatório</span><textarea maxLength={280} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Digite o enunciado da pergunta..." autoFocus /><small>{draft.length}/280</small></label>
          {modal === "new" && <div className={styles.responseType}><span>Tipo de resposta</span><strong>Escala fixa de maturidade</strong><b>⌕ Não editável</b><div className={styles.scaleGrid}>{scaleLabels.map((label, index) => <span key={label}><i>{index + 1}</i>{label}</span>)}</div></div>}
          <label className={styles.requiredToggle}><span><strong>✦ &nbsp; Resposta obrigatória</strong><small>{required ? "Todas as perguntas usam obrigatoriamente esta mesma escala com cinco níveis." : "Esta pergunta poderá ser pulada no diagnóstico."}</small></span><input type="checkbox" checked={required} onChange={(event) => setRequired(event.target.checked)} /></label>
          <footer className={styles.modalFooter}>{modal === "new" ? <span>A pergunta será adicionada ao final da lista.</span> : <button type="button" className={styles.deleteButton} onClick={() => { if (selectedQuestion) deleteQuestion(selectedQuestion.id); setModal(null); }}>Excluir pergunta</button>}<button type="button" className={styles.cancelButton} onClick={() => setModal(null)}>Cancelar</button><button type="button" className={styles.saveButton} onClick={saveQuestion}>{modal === "new" ? <><PlusIcon /> Adicionar pergunta</> : "✓  Salvar alterações"}</button></footer>
        </div></div>}
    </section>
  );
}
