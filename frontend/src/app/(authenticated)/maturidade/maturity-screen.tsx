"use client";

import { useState } from "react";

import styles from "./maturity.module.css";

type Area = {
  id: string;
  name: string;
  owner: string;
  score: number;
  evaluatedAt: string;
};

type Dimension = {
  id: string;
  name: string;
  question: string;
};

const areas: Area[] = [
  { id: "vendas", name: "Vendas", owner: "Ana Ribeiro", score: 2.8, evaluatedAt: "12/08/2026" },
  { id: "locacao", name: "Locação", owner: "Raquel Nunes", score: 2.3, evaluatedAt: "14/08/2026" },
  { id: "ti", name: "TI", owner: "Juliana Alves", score: 3.6, evaluatedAt: "18/08/2026" },
];

const dimensions: Dimension[] = [
  { id: "governanca", name: "Governança de Dados", question: "Existem papéis, comitê e responsabilidades formais de governança nesta área?" },
  { id: "arquitetura", name: "Arquitetura de Dados", question: "A arquitetura de dados está documentada, evolui de forma controlada e atende aos objetivos da área?" },
  { id: "modelagem", name: "Modelagem e Design", question: "Os dados são modelados de forma consistente para os principais processos da área?" },
  { id: "operacoes", name: "Armazenamento e Operações", question: "Os dados são armazenados e operados com disponibilidade, desempenho e rastreabilidade?" },
  { id: "seguranca", name: "Segurança de Dados", question: "Os dados possuem controles de acesso, proteção e monitoramento adequados?" },
  { id: "integracao", name: "Integração e Interoperabilidade", question: "As integrações seguem padrões que preservam a qualidade e o significado dos dados?" },
  { id: "mestres", name: "Dados Mestres e Referência", question: "Os dados mestres e de referência possuem definições, responsáveis e regras claras?" },
  { id: "bi", name: "BI e Data Warehouse", question: "As informações analíticas são confiáveis, acessíveis e alinhadas às necessidades do negócio?" },
  { id: "metadados", name: "Metadados", question: "Os ativos possuem metadados suficientes para serem encontrados e compreendidos?" },
  { id: "qualidade", name: "Qualidade de Dados", question: "A qualidade dos dados é medida, acompanhada e tratada continuamente?" },
  { id: "letramento", name: "Letramento em Dados", question: "As pessoas possuem conhecimento para usar dados com responsabilidade e autonomia?" },
];

const initialAnswers: Record<string, Record<string, number>> = {
  vendas: { governanca: 1 },
  locacao: { governanca: 2 },
  ti: { governanca: 4 },
};

function ArrowIcon() {
  return <span aria-hidden="true">→</span>;
}

function AreaCard({ area, selected, onSelect }: { area: Area; selected: boolean; onSelect: () => void }) {
  return (
    <button type="button" className={`${styles.areaCard} ${selected ? styles.areaCardSelected : ""}`} onClick={onSelect}>
      <span className={styles.areaCardTop}>
        <strong>{area.name}</strong>
        <b>{area.score.toFixed(1)}</b>
      </span>
      <span className={styles.areaCardOwner}>Responsável: {area.owner}</span>
      <span className={styles.areaCardDate}>Última avaliação em {area.evaluatedAt}</span>
    </button>
  );
}

export function MaturityScreen() {
  const [areaId, setAreaId] = useState(areas[0].id);
  const [dimensionIndex, setDimensionIndex] = useState(0);
  const [answers, setAnswers] = useState(initialAnswers);
  const [saved, setSaved] = useState(false);

  const area = areas.find((item) => item.id === areaId) ?? areas[0];
  const dimension = dimensions[dimensionIndex];
  const areaAnswers = answers[areaId] ?? {};
  const currentAnswer = areaAnswers[dimension.id] ?? 0;
  const answeredCount = Object.keys(areaAnswers).length;
  const progress = Math.round(answeredCount / dimensions.length * 100);

  function selectArea(nextAreaId: string) {
    setAreaId(nextAreaId);
    setDimensionIndex(0);
    setSaved(false);
  }

  function answer(value: number) {
    setAnswers((current) => ({
      ...current,
      [areaId]: { ...current[areaId], [dimension.id]: value },
    }));
    setSaved(false);
  }

  function nextDimension() {
    if (dimensionIndex < dimensions.length - 1) {
      setDimensionIndex((current) => current + 1);
      return;
    }
    setSaved(true);
  }

  function jumpToDimension(index: number) {
    setDimensionIndex(index);
    setSaved(false);
  }

  return (
    <section className={styles.page} aria-label="Avaliação de maturidade por área">
      <div className={styles.pageHeader}>
        <div>
          <p className={styles.eyebrow}>Etapa 2 · Diagnóstico</p>
          <h1>Avaliação de maturidade por área</h1>
          <p className={styles.description}>Uma dimensão do DAMA-DMBOK por vez, com nota de 1 a 5. Cada envio registra quem preencheu, a área avaliada e a data e hora.</p>
        </div>
      </div>

      <div className={styles.areaGrid}>
        {areas.map((item) => <AreaCard key={item.id} area={item} selected={item.id === areaId} onSelect={() => selectArea(item.id)} />)}
      </div>

      <div className={styles.contentGrid}>
        <article className={styles.questionCard}>
          <div className={styles.questionTop}>
            <span>Dimensão {dimensionIndex + 1} de {dimensions.length}</span>
            <span>{answeredCount} respondidas</span>
          </div>
          <div className={styles.dimensionTrack}><span style={{ width: `${Math.max(5, progress)}%` }} /></div>
          <p className={styles.questionEyebrow}>{dimension.name}</p>
          <h2>{dimension.question}</h2>

          <div className={styles.scale} role="radiogroup" aria-label="Nível de maturidade">
            {[
              [1, "Inexistente"],
              [2, "Inicial"],
              [3, "Em definição"],
              [4, "Gerenciado"],
              [5, "Otimizado"],
            ].map(([value, label]) => (
              <button key={value} type="button" className={`${styles.scaleOption} ${currentAnswer === value ? styles.scaleOptionSelected : ""}`} onClick={() => answer(Number(value))} role="radio" aria-checked={currentAnswer === value}>
                <span className={styles.scaleNumber}>{value}</span>
                <span className={styles.scaleLabel}>{label}</span>
                <span className={styles.scaleMarker} />
              </button>
            ))}
          </div>

          <div className={styles.scaleLine} />
          <button type="button" className={styles.nextButton} onClick={nextDimension}>
            {dimensionIndex === dimensions.length - 1 ? "Registrar avaliação" : "Próxima dimensão"} <ArrowIcon />
          </button>
          {saved && <p className={styles.savedMessage} role="status">Avaliação mock registrada para {area.name}.</p>}
        </article>

        <aside className={styles.progressCard}>
          <div className={styles.progressHeading}>
            <h2>Progresso</h2>
            <strong>{answeredCount}/{dimensions.length}</strong>
          </div>
          <button type="button" className={styles.resumeButton} onClick={() => jumpToDimension(0)}>▣ &nbsp; Partir da última avaliação</button>
          <div className={styles.dimensionList}>
            {dimensions.map((item, index) => {
              const answered = Boolean(areaAnswers[item.id]);
              const active = index === dimensionIndex;
              return (
                <button type="button" key={item.id} className={`${styles.dimensionItem} ${active ? styles.dimensionItemActive : ""}`} onClick={() => jumpToDimension(index)}>
                  <span className={`${styles.dimensionBullet} ${answered ? styles.dimensionBulletAnswered : ""}`} />
                  <span>{item.name}</span>
                  <b>{answered ? areaAnswers[item.id] : "—"}</b>
                </button>
              );
            })}
          </div>
          <button type="button" className={styles.registerButton} onClick={() => setSaved(true)}>Registrar ({dimensions.length - answeredCount} pendentes)</button>
          <p className={styles.progressHint}>Atalhos: <kbd>1</kbd>-<kbd>5</kbd> respondem, <kbd>↑</kbd> <kbd>↓</kbd></p>
        </aside>
      </div>
    </section>
  );
}
