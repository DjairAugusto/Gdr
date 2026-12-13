import Link from "next/link";

import styles from "./dashboard.module.css";

const dimensions = [
  "Governança",
  "Arquitetura",
  "Modelagem",
  "Operações",
  "Segurança",
  "Integração",
  "Dados mestres",
  "BI / DW",
  "Metadados",
  "Qualidade",
  "Letramento",
];

const maturitySeries = [
  { name: "Consolidado", color: "#173d55", values: [3.4, 2.8, 2.6, 4.1, 3.2, 3.3, 2.2, 3.2, 2, 2.5, 2.8] },
  { name: "Vendas", color: "#285c7c", values: [3.2, 2.6, 2.7, 4.5, 3.4, 3.6, 2.4, 3.7, 2.4, 3, 2.8] },
  { name: "Locação", color: "#76a6bb", values: [3, 2.4, 2.3, 3.8, 3, 3.2, 2, 2.9, 1.8, 2.4, 2.7] },
  { name: "TI", color: "#9bb6c5", values: [4, 3.5, 3.2, 3.9, 4.1, 3.1, 2.5, 3.7, 2.4, 2.8, 3.3] },
];

const areas = [
  { name: "Vendas", owner: "Ana Ribeiro", score: 2.8, timestamp: "12/08/2026 14:32" },
  { name: "Locação", owner: "Rafael Nunes", score: 2.3, timestamp: "14/08/2026 09:10" },
  { name: "TI", owner: "Juliana Alves", score: 3.6, timestamp: "18/08/2026 16:45" },
];

const priorityGaps = [
  { title: "Dados Mestres e Referência", score: "2,0", action: "Criar cadastro mestre único para clientes e contratos." },
  { title: "Metadados", score: "2,0", action: "Preencher dicionário de dados dos ativos de criticidade alta." },
  { title: "Modelagem e Design", score: "2,3", action: "Publicar padrão de modelagem e revisar os modelos dos ativos críticos." },
];

function RadarChart() {
  const centerX = 220;
  const centerY = 180;
  const radius = 125;
  const angleFor = (index: number) => (index / dimensions.length) * Math.PI * 2 - Math.PI / 2;
  const pointFor = (index: number, value: number, extraRadius = 0) => {
    const angle = angleFor(index);
    const distance = radius * (value / 5) + extraRadius;
    return `${centerX + Math.cos(angle) * distance},${centerY + Math.sin(angle) * distance}`;
  };
  const polygonPoints = (scale: number) =>
    dimensions.map((_, index) => pointFor(index, scale * 5)).join(" ");

  return (
    <svg
      className={styles.radar}
      viewBox="0 0 440 360"
      role="img"
      aria-label="Gráfico radar de maturidade consolidada e por área em onze dimensões"
    >
      {[1, 2, 3, 4, 5].map((level) => (
        <polygon key={level} className={styles.grid} points={polygonPoints(level / 5)} />
      ))}
      {dimensions.map((dimension, index) => {
        const outer = pointFor(index, 5);
        const label = pointFor(index, 5, 24).split(",");
        const labelX = Number(label[0]);
        const labelY = Number(label[1]);
        const anchor = labelX < centerX - 10 ? "end" : labelX > centerX + 10 ? "start" : "middle";

        return (
          <g key={dimension}>
            <line className={styles.axis} x1={centerX} y1={centerY} x2={outer.split(",")[0]} y2={outer.split(",")[1]} />
            <text className={styles.axisLabel} x={labelX} y={labelY} textAnchor={anchor}>
              {dimension}
            </text>
          </g>
        );
      })}
      {maturitySeries.map((series, seriesIndex) => (
        <polygon
          key={series.name}
          className={styles.series}
          points={series.values.map((value, index) => pointFor(index, value)).join(" ")}
          style={{
            stroke: series.color,
            fill: series.color,
            fillOpacity: seriesIndex === 0 ? 0.12 : 0.055,
          }}
        />
      ))}
    </svg>
  );
}

export default function DashboardPage() {
  return (
    <section className={styles.dashboard} aria-label="Painel executivo">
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
              <strong>2.9</strong>
              <span>de 5,0 · consolidado</span>
            </div>
          </header>
          <RadarChart />
          <div className={styles.legend} aria-label="Séries do gráfico">
            {maturitySeries.map((series) => (
              <span key={series.name}>
                <i style={{ backgroundColor: series.color }} />
                {series.name}
              </span>
            ))}
          </div>
        </article>

        <div className={styles.sideCards}>
          <article className={styles.areaCard}>
            <h2>Maturidade por área</h2>
            {areas.map((area) => (
              <div className={styles.areaRow} key={area.name}>
                <div className={styles.areaHeading}>
                  <strong>{area.name}</strong>
                  <span>{area.score.toFixed(1)} / 5,0</span>
                </div>
                <div
                  className={styles.progressTrack}
                  role="progressbar"
                  aria-label={`Maturidade de ${area.name}`}
                  aria-valuemin={0}
                  aria-valuemax={5}
                  aria-valuenow={area.score}
                >
                  <span style={{ width: `${area.score * 20}%` }} />
                </div>
                <small>{area.owner} · {area.timestamp}</small>
              </div>
            ))}
          </article>

          <article className={styles.gapsCard}>
            <h2>Gaps prioritários</h2>
            <p>Menores notas consolidadas e ação sugerida.</p>
            <div className={styles.gapList}>
              {priorityGaps.map((gap) => (
                <div className={styles.gap} key={gap.title}>
                  <div>
                    <strong>{gap.title}</strong>
                    <span>{gap.action}</span>
                  </div>
                  <b>{gap.score}</b>
                </div>
              ))}
            </div>
            <Link href="/maturidade" className={styles.reportLink}>
              Ver relatório completo <span aria-hidden="true">↗</span>
            </Link>
          </article>
        </div>
      </div>

      <div className={styles.summaryGrid}>
        <article><span>Ativos catalogados</span><strong>8</strong><small>3 áreas · 4 domínios de dados</small></article>
        <article><span>Políticas vigentes</span><strong>2</strong><small>2 aguardando aprovação do CDO</small></article>
        <article><span>Iniciativas concluídas</span><strong>25%</strong><small>1 de 4 não canceladas</small></article>
        <article><span>Ativos com dado pessoal</span><strong>3</strong><small>Classificados como Restrito/Pessoal</small></article>
      </div>

      <p className={styles.disclaimer}>
        Indicadores e notas de maturidade exibidos como dados de demonstração.
      </p>
    </section>
  );
}
