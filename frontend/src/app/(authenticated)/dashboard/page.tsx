import Link from "next/link";

import { api, requirePermission } from "@/lib/dal";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import type { DashboardArea, DashboardData, DashboardDimension } from "@/lib/types";

import NetworkCharts from "./network-charts";
import styles from "./dashboard.module.css";

type RadarSeries = {
  id: string;
  name: string;
  color: string;
  values: number[];
};

const seriesColors = ["#285c7c", "#76a6bb", "#9bb6c5", "#6a8275", "#bb8b62", "#8877a9"];

function formatScore(score: number | null): string {
  return score === null ? "—" : score.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

function wrapRadarLabel(label: string): string[] {
  const words = label.split(/\s+/);
  const lines: string[] = [];
  let line = "";

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && candidate.length > 18) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }

  if (line) lines.push(line);

  return lines;
}

function formatAssessmentDate(date: string | null): string {
  if (!date) return "Sem avaliação";

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(date));
}

function buildRadarSeries(dimensions: DashboardDimension[], areas: DashboardArea[]): RadarSeries[] {
  const scoredDimensions = dimensions.filter(
    (dimension): dimension is DashboardDimension & { score: number } => dimension.score !== null
  );

  if (scoredDimensions.length < 3) return [];

  const series: RadarSeries[] = [{
    id: "consolidated",
    name: "Consolidado",
    color: "#173d55",
    values: scoredDimensions.map((dimension) => dimension.score),
  }];

  areas.forEach((area, index) => {
    const values = scoredDimensions.map((dimension) =>
      area.dimension_scores.find((item) => item.dimension_id === dimension.id)?.score ?? null
    );

    if (values.every((value): value is number => value !== null)) {
      series.push({
        id: `area-${area.id}`,
        name: area.name,
        color: seriesColors[index % seriesColors.length],
        values,
      });
    }
  });

  return series;
}

function RadarChart({ dimensions, series }: { dimensions: DashboardDimension[]; series: RadarSeries[] }) {
  const centerX = 280;
  const centerY = 230;
  const radius = 150;
  const angleFor = (index: number) => (index / dimensions.length) * Math.PI * 2 - Math.PI / 2;
  const pointFor = (index: number, value: number, extraRadius = 0) => {
    const angle = angleFor(index);
    const distance = radius * (value / 5) + extraRadius;
    return `${centerX + Math.cos(angle) * distance},${centerY + Math.sin(angle) * distance}`;
  };
  const gridPoints = (scale: number) =>
    dimensions.map((_, index) => pointFor(index, scale * 5)).join(" ");

  return (
    <svg
      className={styles.radar}
      viewBox="0 0 560 460"
      role="img"
      aria-label="Gráfico radar de maturidade consolidada e por área"
    >
      {[1, 2, 3, 4, 5].map((level) => (
        <polygon key={level} className={styles.grid} points={gridPoints(level / 5)} />
      ))}
      {dimensions.map((dimension, index) => {
        const [x2, y2] = pointFor(index, 5).split(",");
        const [labelXText, labelYText] = pointFor(index, 5, 20).split(",");
        const labelX = Number(labelXText);
        const labelY = Number(labelYText);
        const anchor = labelX < centerX - 10 ? "end" : labelX > centerX + 10 ? "start" : "middle";
        const lines = wrapRadarLabel(dimension.name);
        const lineHeight = 13;
        const firstLineOffset = -((lines.length - 1) * lineHeight) / 2;

        return (
          <g key={dimension.id}>
            <line className={styles.axis} x1={centerX} y1={centerY} x2={x2} y2={y2} />
            <text className={styles.axisLabel} x={labelX} y={labelY} textAnchor={anchor}>
              {lines.map((line, lineIndex) => (
                <tspan
                  key={`${dimension.id}-${lineIndex}`}
                  x={labelX}
                  dy={lineIndex === 0 ? firstLineOffset : lineHeight}
                >
                  {line}
                </tspan>
              ))}
            </text>
          </g>
        );
      })}
      {series.map((item, index) => (
        <polygon
          key={item.id}
          className={styles.series}
          points={item.values.map((value, dimensionIndex) => pointFor(dimensionIndex, value)).join(" ")}
          style={{
            stroke: item.color,
            fill: item.color,
            fillOpacity: index === 0 ? 0.12 : 0.055,
          }}
        />
      ))}
    </svg>
  );
}

function DashboardEmptyState({ children }: { children: React.ReactNode }) {
  return <p className={styles.emptyState}>{children}</p>;
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams?: { teamInvitation?: string };
}) {
  const currentUser = await requirePermission(PERMISSIONS.dashboardView);
  const data = await api<DashboardData>("/dashboard");
  const scoredDimensions = data.maturity.dimensions.filter(
    (dimension): dimension is DashboardDimension & { score: number } => dimension.score !== null
  );
  const radarSeries = buildRadarSeries(data.maturity.dimensions, data.maturity.areas);
  const priorityGaps = [...scoredDimensions].sort((a, b) => a.score - b.score).slice(0, 3);
  const initiativeCompletion = data.summary.non_cancelled_initiatives_count === 0
    ? null
    : Math.round(
        (data.summary.completed_initiatives_count / data.summary.non_cancelled_initiatives_count) * 100
      );

  return (
    <section className={styles.dashboard} aria-label="Painel executivo">
      {searchParams?.teamInvitation === "log" && <p className={styles.notice} role="status">A conta da equipe foi criada, mas o convite ficou apenas no log do servidor. Configure MAIL_MAILER/SMTP e FRONTEND_URL no deploy para enviar o link de ativação.</p>}
      <header className={styles.pageHeader}>
        <p className={styles.eyebrow}>Painel executivo</p>
        <h1>Maturidade de governança consolidada</h1>
        <p>
          Visão de leitura para o CDO: nota por dimensão do DAMA-DMBOK em cada área avaliada,
          ativos catalogados e andamento do plano de ação.
        </p>
      </header>

      <div className={styles.analysisGrid}>
        <article className={styles.radarCard}>
          <header className={styles.radarHeader}>
            <div>
              <h2>Radar de maturidade</h2>
              <p>Cada eixo é uma dimensão avaliada; a linha escura é o consolidado da empresa.</p>
            </div>
            <div className={styles.consolidatedScore}>
              <strong>{formatScore(data.maturity.overall_score)}</strong>
              <span>de 5,0 · consolidado</span>
            </div>
          </header>
          {radarSeries.length > 0 ? (
            <RadarChart dimensions={scoredDimensions} series={radarSeries} />
          ) : (
            <DashboardEmptyState>
              Ainda não há avaliações suficientes em três ou mais dimensões para montar o radar.
            </DashboardEmptyState>
          )}
          {radarSeries.length > 0 && (
            <div className={styles.legend} aria-label="Séries do gráfico">
              {radarSeries.map((series) => (
                <span key={series.id}>
                  <i style={{ backgroundColor: series.color }} />
                  {series.name}
                </span>
              ))}
            </div>
          )}
        </article>

        <div className={styles.sideCards}>
          <article className={styles.areaCard}>
            <h2>Maturidade por área</h2>
            {data.maturity.areas.length > 0 ? data.maturity.areas.map((area) => (
              <div className={styles.areaRow} key={area.id}>
                <div className={styles.areaHeading}>
                  <strong>{area.name}</strong>
                  <span>{formatScore(area.score)} / 5,0</span>
                </div>
                <div
                  className={styles.progressTrack}
                  role="progressbar"
                  aria-label={`Maturidade de ${area.name}`}
                  aria-valuemin={0}
                  aria-valuemax={5}
                  aria-valuenow={area.score ?? undefined}
                >
                  {area.score !== null && <span style={{ width: `${area.score * 20}%` }} />}
                </div>
                <small>{area.owner ?? "Responsável não definido"} · {formatAssessmentDate(area.assessed_at)}</small>
              </div>
            )) : (
              <DashboardEmptyState>Nenhuma área cadastrada para esta organização.</DashboardEmptyState>
            )}
          </article>

          <article className={styles.gapsCard}>
            <h2>Dimensões prioritárias</h2>
            <p>Dimensões com as menores médias de maturidade registradas.</p>
            {priorityGaps.length > 0 ? (
              <div className={styles.gapList}>
                {priorityGaps.map((dimension) => (
                  <div className={styles.gap} key={dimension.id}>
                    <div>
                      <strong>{dimension.name}</strong>
                      <span>
                        {dimension.assessment_count} {dimension.assessment_count === 1 ? "avaliação" : "avaliações"}
                      </span>
                    </div>
                    <b>{formatScore(dimension.score)}</b>
                  </div>
                ))}
              </div>
            ) : (
              <DashboardEmptyState>Nenhuma dimensão avaliada ainda.</DashboardEmptyState>
            )}
            {hasPermission(currentUser.permissions, PERMISSIONS.maturityView) && (
              <Link href="/maturidade" className={styles.reportLink}>
                Ver avaliações <span aria-hidden="true">↗</span>
              </Link>
            )}
          </article>
        </div>
      </div>

      <NetworkCharts data={data.network} />

      <div className={styles.summaryGrid}>
        <article>
          <span>Ativos catalogados</span>
          <strong>{data.summary.assets_count}</strong>
          <small>{data.summary.areas_count} áreas · {data.summary.domains_count} domínios</small>
        </article>
        <article>
          <span>Políticas publicadas</span>
          <strong>{data.summary.published_policies_count}</strong>
          <small>{data.summary.policies_in_review_count} em revisão</small>
        </article>
        <article>
          <span>Iniciativas concluídas</span>
          <strong>{initiativeCompletion === null ? "—" : `${initiativeCompletion}%`}</strong>
          <small>
            {data.summary.completed_initiatives_count} de {data.summary.non_cancelled_initiatives_count} não canceladas
          </small>
        </article>
        <article>
          <span>Ativos sensíveis</span>
          <strong>{data.summary.sensitive_assets_count}</strong>
          <small>Classificados como Sensível</small>
        </article>
      </div>
    </section>
  );
}
