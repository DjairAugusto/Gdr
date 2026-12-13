"use client";

import { useMemo, useState, useTransition } from "react";

import { saveMaturity } from "@/app/actions/governance";
import type { MaturityData } from "@/lib/governance";

import styles from "./maturity.module.css";

type Area = MaturityData["areas"][number];
type Dimension = MaturityData["dimensions"][number];
type AnswersByArea = Record<number, Record<number, number>>;

const scaleLabels = ["Inexistente", "Inicial", "Em definição", "Gerenciado", "Otimizado"];

function initialAnswers(data: MaturityData): AnswersByArea {
  return data.assessments.reduce<AnswersByArea>((result, assessment) => {
    result[assessment.area_id] ??= {};
    result[assessment.area_id][assessment.dimension_id] = assessment.value;
    return result;
  }, {});
}

function formatDate(value: string | null): string {
  if (!value) return "Sem avaliação";
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" }).format(new Date(value));
}

function ArrowIcon() {
  return <span aria-hidden="true">→</span>;
}

function AreaCard({
  area,
  selected,
  onSelect,
}: {
  area: Area;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      className={`${styles.areaCard} ${selected ? styles.areaCardSelected : ""}`}
      onClick={onSelect}
    >
      <span className={styles.areaCardTop}>
        <strong>{area.name}</strong>
        <b>{area.score === null ? "—" : area.score.toFixed(1)}</b>
      </span>
      <span className={styles.areaCardOwner}>Responsável: {area.owner ?? "Não definido"}</span>
      <span className={styles.areaCardDate}>Última avaliação em {formatDate(area.evaluated_at)}</span>
    </button>
  );
}

export function MaturityScreen({ initialData, canManage }: { initialData: MaturityData; canManage: boolean }) {
  const [data, setData] = useState(initialData);
  const [areaId, setAreaId] = useState(initialData.areas[0]?.id ?? 0);
  const [dimensionIndex, setDimensionIndex] = useState(0);
  const [answers, setAnswers] = useState(() => initialAnswers(initialData));
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [isSaving, startSaving] = useTransition();

  const area = data.areas.find((item) => item.id === areaId);
  const dimensions = data.dimensions;
  const dimension: Dimension | undefined = dimensions[dimensionIndex];
  const areaAnswers = answers[areaId] ?? {};
  const currentAnswer = dimension ? (areaAnswers[dimension.id] ?? 0) : 0;
  const answeredCount = Object.keys(areaAnswers).length;
  const progress = dimensions.length ? Math.round((answeredCount / dimensions.length) * 100) : 0;
  const pendingCount = dimensions.length - answeredCount;
  const answerPayload = useMemo(
    () => Object.entries(areaAnswers).map(([dimensionId, value]) => ({
      dimension_id: Number(dimensionId),
      value,
    })),
    [areaAnswers],
  );

  function selectArea(nextAreaId: number) {
    setAreaId(nextAreaId);
    setDimensionIndex(0);
    setSaved(false);
    setError("");
  }

  function answer(value: number) {
    if (!dimension) return;
    setAnswers((current) => ({
      ...current,
      [areaId]: { ...current[areaId], [dimension.id]: value },
    }));
    setSaved(false);
    setError("");
  }

  function persistAssessment() {
    if (!area || answerPayload.length === 0) {
      setError("Registre ao menos uma resposta antes de salvar.");
      return;
    }

    startSaving(async () => {
      const result = await saveMaturity({ area_id: area.id, answers: answerPayload });
      if (!result.ok) {
        setError(result.error);
        return;
      }

      setData(result.data);
      setAnswers(initialAnswers(result.data));
      setSaved(true);
      setError("");
    });
  }

  function nextDimension() {
    if (dimensionIndex < dimensions.length - 1) {
      setDimensionIndex((current) => current + 1);
      return;
    }
    persistAssessment();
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

      {data.areas.length > 0 ? (
        <div className={styles.areaGrid}>
          {data.areas.map((item) => (
            <AreaCard key={item.id} area={item} selected={item.id === areaId} onSelect={() => selectArea(item.id)} />
          ))}
        </div>
      ) : (
        <p className={styles.savedMessage}>Cadastre uma área antes de iniciar uma avaliação.</p>
      )}

      {area && dimension ? (
        <div className={styles.contentGrid}>
          <article className={styles.questionCard}>
            <div className={styles.questionTop}>
              <span>Dimensão {dimensionIndex + 1} de {dimensions.length}</span>
              <span>{answeredCount} respondidas</span>
            </div>
            <div className={styles.dimensionTrack}><span style={{ width: `${Math.max(5, progress)}%` }} /></div>
            <p className={styles.questionEyebrow}>{dimension.name}</p>
            <h2>{dimension.question ?? dimension.name}</h2>

            <div className={styles.scale} role="radiogroup" aria-label="Nível de maturidade">
              {scaleLabels.map((label, index) => {
                const value = index + 1;
                return (
                  <button
                    key={value}
                    type="button"
                    className={`${styles.scaleOption} ${currentAnswer === value ? styles.scaleOptionSelected : ""}`}
                    onClick={() => answer(value)}
                    disabled={!canManage}
                    role="radio"
                    aria-checked={currentAnswer === value}
                  >
                    <span className={styles.scaleNumber}>{value}</span>
                    <span className={styles.scaleLabel}>{label}</span>
                    <span className={styles.scaleMarker} />
                  </button>
                );
              })}
            </div>

            <div className={styles.scaleLine} />
            {canManage ? <button type="button" className={styles.nextButton} onClick={nextDimension} disabled={isSaving}>
              {isSaving ? "Salvando..." : dimensionIndex === dimensions.length - 1 ? "Registrar avaliação" : "Próxima dimensão"} <ArrowIcon />
            </button> : <p className={styles.savedMessage}>Seu perfil pode consultar as avaliações, mas não alterá-las.</p>}
            {saved && <p className={styles.savedMessage} role="status">Avaliação salva para {area.name}.</p>}
            {error && <p className={styles.savedMessage} role="alert">{error}</p>}
          </article>

          <aside className={styles.progressCard}>
            <div className={styles.progressHeading}>
              <h2>Progresso</h2>
              <strong>{answeredCount}/{dimensions.length}</strong>
            </div>
            {canManage && <button type="button" className={styles.resumeButton} onClick={() => jumpToDimension(0)}>▣ &nbsp; Partir da última avaliação</button>}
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
            {canManage && <button type="button" className={styles.registerButton} onClick={persistAssessment} disabled={isSaving}>
              {isSaving ? "Salvando..." : `Registrar (${pendingCount} pendentes)`}
            </button>}
            <p className={styles.progressHint}>Atalhos: <kbd>1</kbd>-<kbd>5</kbd> respondem, <kbd>↑</kbd> <kbd>↓</kbd></p>
          </aside>
        </div>
      ) : null}
    </section>
  );
}
