export function StepProgress({ current, total }: { current: number; total: number }) {
  return (
    <div className="step-progress" aria-label={`Etapa ${current} de ${total}`}>
      <div className="step-dots" aria-hidden="true">
        {Array.from({ length: total }, (_, index) => {
          const stepNumber = index + 1;
          const active = stepNumber === current;
          const done = stepNumber < current;

          return (
            <span
              key={stepNumber}
              className={`step-dot ${active ? "active" : ""} ${done ? "done" : ""}`}
            />
          );
        })}
      </div>
      <span className="step-counter">{current} de {total}</span>
    </div>
  );
}

export function Breadcrumb({ items }: { items: string[] }) {
  return (
    <nav className="breadcrumb" aria-label="Contexto">
      {items.map((item, index) => {
        const last = index === items.length - 1;

        return (
          <span key={`${item}-${index}`} className="breadcrumb-item">
            <span>{item}</span>
            {!last && <span className="breadcrumb-separator">›</span>}
          </span>
        );
      })}
    </nav>
  );
}
