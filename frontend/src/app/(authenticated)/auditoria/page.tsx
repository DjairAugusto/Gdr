"use client";

import { useMemo, useState } from "react";

import styles from "./audit.module.css";

type AuditEntry = { date: string; user: string; action: string; target: string; category: string };

const entries: AuditEntry[] = [
  { date: "28/08/2026 11:04", user: "Ana Ribeiro", action: "Classificou ativo como Restrito/Pessoal", target: "tb_clientes", category: "Dados" },
  { date: "27/08/2026 17:22", user: "Helena Prado", action: "Enviou política para aprovação", target: "Padrão de Qualidade de Dados Cadastrais v1.0", category: "Políticas" },
  { date: "27/08/2026 09:47", user: "Juliana Alves", action: "Registrou incidente de segurança", target: "Falha de expurgo em base de logs", category: "Segurança" },
  { date: "26/08/2026 15:12", user: "Rafael Nunes", action: "Respondeu questionário de maturidade", target: "Área Locação", category: "Maturidade" },
  { date: "24/08/2026 08:35", user: "Camila Souza", action: "Abriu solicitação de titular", target: "Titular #48211 — Exclusão", category: "Privacidade" },
  { date: "21/08/2026 14:58", user: "Diego Matos", action: "Vinculou ativos de treinamento ao modelo", target: "Score de crédito para locação", category: "IA" },
  { date: "18/08/2026 10:03", user: "Helena Prado", action: "Criou área de negócio", target: "TI", category: "Estrutura" },
];

export default function AuditPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todas");
  const visibleEntries = useMemo(() => entries.filter((entry) => {
    const matchesCategory = category === "Todas" || entry.category === category;
    const searchable = `${entry.user} ${entry.action} ${entry.target}`.toLowerCase();
    return matchesCategory && searchable.includes(query.toLowerCase());
  }), [category, query]);
  const categories = ["Todas", ...Array.from(new Set(entries.map((entry) => entry.category)))];

  return (
    <section className={styles.page} aria-label="Trilha de auditoria">
      <header className={styles.pageHeader}><div><p className={styles.eyebrow}>Transversal</p><h1>Trilha de auditoria</h1><p className={styles.description}>Toda operação relevante em qualquer etapa é registrada com usuário, data e hora e ação. O perfil Auditor / Qualidade tem acesso somente à leitura deste histórico.</p></div><span className={styles.readOnly}>Somente leitura</span></header>
      <article className={styles.card}>
        <div className={styles.cardHeader}><div><h2>Últimos registros</h2><p>Ordenados do mais recente para o mais antigo.</p></div><span className={styles.counter}>{visibleEntries.length} registros</span></div>
        <div className={styles.filters}><label>Pesquisar<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Usuário, ação ou objeto" /></label><label>Categoria<select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label></div>
        <div className={styles.entryList}>{visibleEntries.map((entry) => <div className={styles.entry} key={`${entry.date}-${entry.user}`}><time>{entry.date}</time><strong>{entry.user}</strong><p>{entry.action} <b>— {entry.target}</b></p><span>{entry.category}</span></div>)}</div>
        {visibleEntries.length === 0 && <p className={styles.empty}>Nenhum registro corresponde aos filtros informados.</p>}
        <footer className={styles.cardFooter}>Exibindo dados de demonstração · Integração com o histórico real será adicionada posteriormente.</footer>
      </article>
    </section>
  );
}
