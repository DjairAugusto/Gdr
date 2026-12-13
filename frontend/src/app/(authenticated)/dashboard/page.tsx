import Link from "next/link";

import styles from "./dashboard.module.css";

export default function DashboardPage() {
  return (
    <section className={styles.dashboard} aria-label="Painel executivo">
      <header className={styles.pageHeader}>
        <p className={styles.eyebrow}>Visão geral</p>
        <h1>Painel executivo</h1>
        <p>Acompanhe os principais indicadores e continue a configuração da governança de dados.</p>
      </header>

      <div className={styles.metrics} aria-label="Indicadores de governança">
        <article className={styles.metric}>
          <span>Áreas cadastradas</span>
          <strong>03</strong>
          <small>Estrutura organizacional</small>
        </article>
        <article className={styles.metric}>
          <span>Maturidade média</span>
          <strong>2,9 <small>/ 5</small></strong>
          <small>Última avaliação</small>
        </article>
        <article className={styles.metric}>
          <span>Iniciativas ativas</span>
          <strong>02</strong>
          <small>Em andamento</small>
        </article>
      </div>

      <div className={styles.contentGrid}>
        <article className={styles.card}>
          <p className={styles.cardEyebrow}>Próximo passo</p>
          <h2>Avance o diagnóstico de maturidade</h2>
          <p>Revise as dimensões do DAMA-DMBOK e registre o estágio atual de cada área.</p>
          <Link className={styles.primaryLink} href="/maturidade">
            Continuar avaliação <span aria-hidden="true">→</span>
          </Link>
        </article>

        <article className={styles.card}>
          <p className={styles.cardEyebrow}>Acesso rápido</p>
          <h2>Explore seu espaço de governança</h2>
          <div className={styles.quickLinks}>
            <Link href="/iniciativas">Iniciativas <span aria-hidden="true">→</span></Link>
            <Link href="/questionarios">Questionários <span aria-hidden="true">→</span></Link>
            <Link href="/auditoria">Trilha de auditoria <span aria-hidden="true">→</span></Link>
          </div>
        </article>
      </div>

      <p className={styles.disclaimer}>
        Os indicadores exibidos são dados de demonstração e ainda não estão conectados aos dados da organização.
      </p>
    </section>
  );
}