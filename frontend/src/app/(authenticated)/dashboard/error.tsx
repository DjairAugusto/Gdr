"use client";

import { useEffect } from "react";

import styles from "./dashboard.module.css";

export default function DashboardErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Falha ao carregar os dados do painel executivo.", error);
  }, [error]);

  return (
    <section className={styles.dashboard} role="alert">
      <h1>Não foi possível carregar o painel</h1>
      <p className={styles.emptyState}>
        Verifique a conexão com o backend e tente novamente.
      </p>
      <button type="button" onClick={reset}>
        Tentar novamente
      </button>
    </section>
  );
}
