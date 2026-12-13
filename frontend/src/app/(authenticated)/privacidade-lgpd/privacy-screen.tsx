"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";

import { loadCatalog, saveCatalogRecord } from "@/app/actions/governance";
import type { CatalogAsset, CatalogData } from "@/lib/governance";

import styles from "../management.module.css";

type PrivacyAsset = CatalogAsset & {
  areaId: number;
  areaName: string;
  domainId: number;
  domainName: string;
};

function flatten(data: CatalogData): PrivacyAsset[] {
  return data.areas.flatMap((area) => area.domains.flatMap((domain) => domain.assets.map((asset) => ({
    ...asset,
    areaId: area.id,
    areaName: area.name,
    domainId: domain.id,
    domainName: domain.name,
  }))));
}

export function PrivacyScreen({ initialData }: { initialData: CatalogData }) {
  const [data, setData] = useState(initialData);
  const [selected, setSelected] = useState<PrivacyAsset | null>(null);
  const [query, setQuery] = useState("");
  const [personalOnly, setPersonalOnly] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const assets = useMemo(() => flatten(data).filter((asset) => {
    const text = `${asset.name ?? ""} ${asset.areaName} ${asset.domainName} ${asset.legal_basis}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (!personalOnly || asset.personal_data);
  }), [data, personalOnly, query]);

  async function savePrivacyFields(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    const form = new FormData(event.currentTarget);
    setIsSaving(true);
    setError("");
    const result = await saveCatalogRecord({
      kind: "update-asset",
      id: selected.id,
      data: {
        area_id: selected.areaId,
        domain_id: selected.domainId,
        name: selected.name ?? "",
        type: selected.type,
        criticality: selected.criticality,
        sensitivity: String(form.get("sensitivity")),
        personal_data: form.get("personal_data") === "on",
        purpose: selected.purpose,
        retention: String(form.get("retention") ?? "").trim(),
        legal_basis: String(form.get("legal_basis") ?? "").trim(),
      },
    });
    if (!result.ok) {
      setIsSaving(false);
      setError(result.error);
      return;
    }

    const updated = await loadCatalog();
    setIsSaving(false);
    if (!updated.ok) {
      setError(updated.error);
      return;
    }
    setData(updated.data);
    setSelected(null);
  }

  return (
    <section className={styles.page} aria-label="Privacidade e LGPD">
      <header className={styles.header}>
        <div><p className={styles.eyebrow}>Etapa 5 · Conformidade</p><h1>Privacidade e LGPD</h1><p className={styles.description}>Consulte e mantenha base legal, retenção, sensibilidade e classificação de dados pessoais dos ativos catalogados.</p></div>
        <Link className={styles.secondary} href="/estrutura">Abrir catálogo de dados</Link>
      </header>
      {error && <p className={styles.alert} role="alert">{error}</p>}
      <div className={`${styles.card} ${styles.toolbar}`}>
        <label>Pesquisar<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ativo, área, domínio ou base legal" /></label>
        <label><input type="checkbox" checked={personalOnly} onChange={(event) => setPersonalOnly(event.target.checked)} /> Somente ativos com dados pessoais</label>
        <span>{assets.length} ativos</span>
      </div>
      <div className={styles.card}>
        {assets.length ? <table className={styles.table}>
          <thead><tr><th>Ativo</th><th>Área / domínio</th><th>Dados pessoais</th><th>Base legal</th><th>Retenção</th><th>Sensibilidade</th><th></th></tr></thead>
          <tbody>{assets.map((asset) => <tr key={asset.id}>
            <td><strong>{asset.name ?? "Ativo sem nome"}</strong></td><td>{asset.areaName} / {asset.domainName}</td><td>{asset.personal_data ? "Sim" : "Não"}</td><td>{asset.legal_basis}</td><td>{asset.retention}</td><td>{asset.sensitivity}</td>
            <td><button type="button" className={styles.quiet} onClick={() => setSelected(asset)}>Editar</button></td>
          </tr>)}</tbody>
        </table> : <p className={styles.empty}>Nenhum ativo corresponde aos filtros. Cadastre e classifique ativos no catálogo.</p>}
      </div>
      {selected && <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
        <form className={styles.modal} onSubmit={savePrivacyFields} role="dialog" aria-modal="true" aria-labelledby="privacy-edit-title">
          <header className={styles.modalHeader}><div><h2 id="privacy-edit-title">Revisar privacidade do ativo</h2><p>{selected.name ?? "Ativo"} · {selected.areaName} / {selected.domainName}</p></div><button type="button" className={styles.close} onClick={() => setSelected(null)} aria-label="Fechar">×</button></header>
          <div className={styles.formGrid}>
            <label className={`${styles.field} ${styles.wide}`}>Classificação de sensibilidade<select name="sensitivity" defaultValue={selected.sensitivity}><option value="Publico">Público</option><option value="Interno">Interno</option><option value="Confidencial">Confidencial</option><option value="Sensivel">Sensível</option></select></label>
            <label className={`${styles.field} ${styles.wide}`}>Base legal<input name="legal_basis" required defaultValue={selected.legal_basis} /></label>
            <label className={`${styles.field} ${styles.wide}`}>Prazo de retenção<input name="retention" required defaultValue={selected.retention} /></label>
            <label className={styles.check}><input name="personal_data" type="checkbox" defaultChecked={selected.personal_data} /> Contém dados pessoais</label>
          </div>
          <footer className={styles.modalFooter}><button type="button" className={styles.secondary} onClick={() => setSelected(null)}>Cancelar</button><button type="submit" className={styles.primary} disabled={isSaving}>{isSaving ? "Salvando..." : "Salvar classificação"}</button></footer>
        </form>
      </div>}
    </section>
  );
}
