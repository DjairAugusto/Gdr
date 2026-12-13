"use client";

import { useState } from "react";

import { searchAudit } from "@/app/actions/governance";
import type { AuditData } from "@/lib/governance";

import styles from "./audit.module.css";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(value));
}

export function AuditScreen({ initialData }: { initialData: AuditData }) {
  const [data, setData] = useState(initialData);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todas");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function load(search: string, selectedCategory: string, page: number) {
    setIsLoading(true);
    setError("");
    const result = await searchAudit(search, selectedCategory, page);
    setIsLoading(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setData(result.data);
  }

  return (
    <section className={styles.page} aria-label="Trilha de auditoria">
      <header className={styles.pageHeader}><div><p className={styles.eyebrow}>Transversal</p><h1>Trilha de auditoria</h1><p className={styles.description}>Operações relevantes da organização são registradas com usuário, data, hora, ação e categoria. O histórico é somente leitura.</p></div><span className={styles.readOnly}>Somente leitura</span></header>
      <article className={styles.card}>
        <div className={styles.cardHeader}><div><h2>Últimos registros</h2><p>Ordenados do mais recente para o mais antigo.</p></div><span className={styles.counter}>{data.total} registros</span></div>
        <form className={styles.filters} onSubmit={(event) => { event.preventDefault(); void load(query, category, 1); }}>
          <label>Pesquisar<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Usuário, ação ou objeto" /></label>
          <label>Categoria<select value={category} onChange={(event) => { setCategory(event.target.value); void load(query, event.target.value, 1); }}><option>Todas</option>{data.categories.map((item) => <option key={item}>{item}</option>)}</select></label>
          <button type="submit" className={styles.searchButton} disabled={isLoading}>{isLoading ? "Buscando..." : "Pesquisar"}</button>
        </form>
        {error && <p role="alert" className={styles.empty}>{error}</p>}
        <div className={styles.entryList}>
          {data.data.map((entry) => <div className={styles.entry} key={entry.id}><time>{formatDate(entry.date)}</time><strong>{entry.user}</strong><p>{entry.action} <b>— {entry.target}</b></p><span>{entry.category}</span></div>)}
        </div>
        {data.data.length === 0 && !error && <p className={styles.empty}>Nenhuma operação registrada para os filtros informados. Eventos novos aparecerão aqui após as operações do sistema.</p>}
        <footer className={styles.cardFooter}>
          <span>Página {data.current_page} de {data.last_page}</span>
          <div className={styles.pagination}>
            <button type="button" disabled={isLoading || data.current_page <= 1} onClick={() => void load(query, category, data.current_page - 1)}>Anterior</button>
            <button type="button" disabled={isLoading || data.current_page >= data.last_page} onClick={() => void load(query, category, data.current_page + 1)}>Próxima</button>
          </div>
        </footer>
      </article>
    </section>
  );
}
