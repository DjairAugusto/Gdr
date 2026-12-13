import styles from "./progress.module.css";

export function StepProgress({ current, total }: { current: number; total: number }) {
  return (
    <div className={styles.stepProgress} aria-label={`Etapa ${current} de ${total}`}>
      <div className={styles.stepDots} aria-hidden="true">
        {Array.from({ length: total }, (_, index) => {
          const stepNumber = index + 1;
          const active = stepNumber === current;
          const done = stepNumber < current;

          return (
            <span
              key={stepNumber}
              className={`${styles.stepDot} ${active ? styles.active : ""} ${done ? styles.done : ""}`}
            />
          );
        })}
      </div>
      <span className={styles.stepCounter}>{current} de {total}</span>
    </div>
  );
}

export function Breadcrumb({ items }: { items: string[] }) {
  return (
    <nav className={styles.breadcrumb} aria-label="Contexto">
      {items.map((item, index) => {
        const last = index === items.length - 1;

        return (
          <span key={`${item}-${index}`} className={styles.breadcrumbItem}>
            <span>{item}</span>
            {!last && <span className={styles.breadcrumbSeparator}>›</span>}
          </span>
        );
      })}
    </nav>
  );
}