import Link from "next/link";

import styles from "./section-placeholder.module.css";

export function SectionPlaceholder({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <section className={styles.page} aria-labelledby="section-title">
      <p className={styles.eyebrow}>Governance Hub</p>
      <h1 id="section-title">{title}</h1>
      <p className={styles.description}>{description}</p>
      <div className={styles.notice}>
        <strong>Esta área ainda está em desenvolvimento.</strong>
        <span>Você pode continuar usando os módulos já disponíveis no menu lateral.</span>
      </div>
      <Link href="/dashboard" className={styles.link}>
        Voltar ao painel executivo <span aria-hidden="true">→</span>
      </Link>
    </section>
  );
}
