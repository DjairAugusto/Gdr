"use client";

import { useState, type FormEvent } from "react";

import { loadCatalog, saveCatalogRecord } from "@/app/actions/governance";
import type { CatalogArea, CatalogData, CatalogDomain } from "@/lib/governance";

import styles from "../management.module.css";

type Dialog = {
  kind: "area" | "domain" | "asset";
  id?: number;
  areaId?: number;
  domainId?: number;
  record?: Record<string, string | number | boolean | null>;
};

const sensitivities = ["Publico", "Interno", "Confidencial", "Sensivel"];
const criticalities = ["Baixa", "Media", "Alta", "Critica"];
const assetTypes = ["Banco de Dados", "Arquivo", "Sistema", "Documento", "API"];

function label(value: string) {
  return value === "Sensivel" ? "Sensível" : value === "Publico" ? "Público" : value;
}

export function StructureScreen({
  initialData,
  canManageAreas,
  canManageDomains,
  canManageAssets,
}: {
  initialData: CatalogData;
  canManageAreas: boolean;
  canManageDomains: boolean;
  canManageAssets: boolean;
}) {
  const [data, setData] = useState(initialData);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [sensitivity, setSensitivity] = useState("Todas");
  const [personalOnly, setPersonalOnly] = useState(false);
  const [expandedAreas, setExpandedAreas] = useState<number[]>(initialData.areas.map((area) => area.id));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  function openArea(area?: CatalogArea) {
    setDialog({ kind: "area", id: area?.id, record: area ? { name: area.name, owner_id: area.owner_id } : undefined });
  }

  function openDomain(areaId: number, domain?: CatalogDomain) {
    setDialog({ kind: "domain", id: domain?.id, areaId, record: domain ? { name: domain.name, description: domain.description } : undefined });
  }

  function openAsset(areaId: number, domainId: number, asset?: CatalogDomain["assets"][number]) {
    setDialog({
      kind: "asset",
      id: asset?.id,
      areaId,
      domainId,
      record: asset ? { ...asset } : undefined,
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dialog) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    let action: Parameters<typeof saveCatalogRecord>[0];

    if (dialog.kind === "area") {
      const data = { name, owner_id: Number(form.get("owner_id")) };
      action = dialog.id
        ? { kind: "update-area", id: dialog.id, data }
        : { kind: "create-area", data };
    } else if (dialog.kind === "domain") {
      const data = { name, description: String(form.get("description") ?? "").trim() };
      if (dialog.id) {
        action = { kind: "update-domain", id: dialog.id, data };
      } else {
        action = {
          kind: "create-domain",
          data: { area_id: Number(form.get("area_id")), ...data },
        };
      }
    } else {
      const assetData = {
        name,
        area_id: Number(form.get("area_id")),
        domain_id: Number(form.get("domain_id")),
        type: String(form.get("type")),
        criticality: String(form.get("criticality")),
        sensitivity: String(form.get("sensitivity")),
        personal_data: form.get("personal_data") === "on",
        purpose: String(form.get("purpose") ?? "").trim(),
        retention: String(form.get("retention") ?? "").trim(),
        legal_basis: String(form.get("legal_basis") ?? "").trim(),
      };
      action = dialog.id
        ? { kind: "update-asset", id: dialog.id, data: assetData }
        : { kind: "create-asset", data: assetData };
    }

    setIsSaving(true);
    setError("");
    const result = await saveCatalogRecord(action);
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
    setDialog(null);
  }

  async function remove(kind: "area" | "domain" | "asset", id: number, name: string) {
    if (!window.confirm(`Excluir ${name}?`)) return;
    const action = kind === "area"
      ? { kind: "delete-area" as const, id }
      : kind === "domain"
        ? { kind: "delete-domain" as const, id }
        : { kind: "delete-asset" as const, id };
    const result = await saveCatalogRecord(action);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    const updated = await loadCatalog();
    if (!updated.ok) {
      setError(updated.error);
      return;
    }
    setData(updated.data);
  }

  function filteredAssets(domain: CatalogDomain) {
    return domain.assets.filter((asset) => {
      const matchesSensitivity = sensitivity === "Todas" || asset.sensitivity === sensitivity;
      return matchesSensitivity && (!personalOnly || asset.personal_data);
    });
  }

  return (
    <section className={styles.page} aria-label="Estrutura organizacional e catálogo de ativos">
      <header className={styles.header}>
        <div><p className={styles.eyebrow}>Etapa 1 · Fundação</p><h1>Estrutura e catálogo de ativos</h1><p className={styles.description}>Organize áreas, domínios e ativos com responsáveis, classificação, criticidade e informações de privacidade.</p></div>
        {canManageAreas && <button type="button" className={styles.primary} onClick={() => openArea()}>+ Nova área</button>}
      </header>
      {error && <p className={styles.alert} role="alert">{error}</p>}
      <div className={`${styles.card} ${styles.toolbar}`}>
        <strong>Filtrar por sensibilidade</strong>
        <select value={sensitivity} onChange={(event) => setSensitivity(event.target.value)} aria-label="Sensibilidade">
          <option value="Todas">Todas</option>{sensitivities.map((value) => <option key={value} value={value}>{label(value)}</option>)}
        </select>
        <label><input type="checkbox" checked={personalOnly} onChange={(event) => setPersonalOnly(event.target.checked)} /> Somente dados pessoais</label>
      </div>
      <div className={`${styles.card} ${styles.tree}`}>
        {data.areas.map((area) => (
          <section className={styles.treeArea} key={area.id}>
            <div className={styles.treeHeading}>
              <button type="button" className={styles.quiet} aria-label={`Expandir ou recolher ${area.name}`} onClick={() => setExpandedAreas((current) => current.includes(area.id) ? current.filter((id) => id !== area.id) : [...current, area.id])}>{expandedAreas.includes(area.id) ? "⌄" : "›"}</button>
              <strong>{area.name}</strong><small>Responsável: {area.owner ?? "Não definido"} · {area.domains.length} domínios</small>
              {canManageDomains && <button type="button" className={styles.quiet} onClick={() => openDomain(area.id)}>+ Domínio</button>}
              {canManageAreas && <><button type="button" className={styles.quiet} onClick={() => openArea(area)}>Editar</button><button type="button" className={styles.quiet} onClick={() => void remove("area", area.id, area.name)}>Excluir</button></>}
            </div>
            {expandedAreas.includes(area.id) && <div className={styles.treeChildren}>
              {area.domains.map((domain) => (
                <section className={styles.treeDomain} key={domain.id}>
                  <div className={styles.treeDomainHeading}><strong>{domain.name}</strong><span>{domain.description}</span>
                    {canManageAssets && <button type="button" className={styles.quiet} onClick={() => openAsset(area.id, domain.id)}>+ Ativo</button>}
                    {canManageDomains && <><button type="button" className={styles.quiet} onClick={() => openDomain(area.id, domain)}>Editar</button><button type="button" className={styles.quiet} onClick={() => void remove("domain", domain.id, domain.name)}>Excluir</button></>}
                  </div>
                  {filteredAssets(domain).map((asset) => (
                    <div className={styles.assetRow} key={asset.id}>
                      <strong>{asset.name ?? "Ativo sem nome"}</strong><span>{asset.type}</span><span className={styles.badge}>{label(asset.sensitivity)}</span><span>{asset.personal_data ? "Dado pessoal" : asset.criticality}</span>
                      {canManageAssets && <div className={styles.inlineActions}><button type="button" className={styles.quiet} onClick={() => openAsset(area.id, domain.id, asset)}>Editar</button><button type="button" className={styles.quiet} onClick={() => void remove("asset", asset.id, asset.name ?? "ativo")}>Excluir</button></div>}
                    </div>
                  ))}
                  {domain.assets.length === 0 && <p className={styles.empty}>Nenhum ativo neste domínio.</p>}
                </section>
              ))}
              {area.domains.length === 0 && <p className={styles.empty}>Cadastre um domínio para começar o catálogo desta área.</p>}
            </div>}
          </section>
        ))}
        {data.areas.length === 0 && <p className={styles.empty}>Nenhuma área cadastrada. Comece criando uma área de negócio.</p>}
      </div>

      {dialog && <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDialog(null); }}>
        <form className={styles.modal} onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="catalog-dialog-title">
          <header className={styles.modalHeader}><div><h2 id="catalog-dialog-title">{dialog.id ? "Editar" : "Novo"} {dialog.kind === "area" ? "área" : dialog.kind === "domain" ? "domínio" : "ativo"}</h2><p>As alterações são salvas na organização.</p></div><button type="button" className={styles.close} onClick={() => setDialog(null)} aria-label="Fechar">×</button></header>
          <div className={styles.formGrid}>
            {dialog.kind === "area" && <>
              <label className={`${styles.field} ${styles.wide}`}>Nome da área<input name="name" required defaultValue={String(dialog.record?.name ?? "")} /></label>
              <label className={`${styles.field} ${styles.wide}`}>Responsável<select name="owner_id" required defaultValue={String(dialog.record?.owner_id ?? "")}><option value="" disabled>Selecione uma pessoa</option>{data.members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}</select></label>
            </>}
            {dialog.kind === "domain" && <>
              {!dialog.id && <label className={`${styles.field} ${styles.wide}`}>Área<select name="area_id" required defaultValue={dialog.areaId}>{data.areas.map((area) => <option key={area.id} value={area.id}>{area.name}</option>)}</select></label>}
              <label className={`${styles.field} ${styles.wide}`}>Nome do domínio<input name="name" required defaultValue={String(dialog.record?.name ?? "")} /></label>
              <label className={`${styles.field} ${styles.wide}`}>Descrição<textarea name="description" required defaultValue={String(dialog.record?.description ?? "")} /></label>
            </>}
            {dialog.kind === "asset" && <>
              <label className={`${styles.field} ${styles.wide}`}>Nome do ativo<input name="name" required defaultValue={String(dialog.record?.name ?? "")} /></label>
              <label className={styles.field}>Área<select name="area_id" required defaultValue={dialog.areaId}>{data.areas.map((area) => <option key={area.id} value={area.id}>{area.name}</option>)}</select></label>
              <label className={styles.field}>Domínio<select name="domain_id" required defaultValue={dialog.domainId}>{data.areas.flatMap((area) => area.domains).map((domain) => <option key={domain.id} value={domain.id}>{domain.name}</option>)}</select></label>
              <label className={styles.field}>Tipo<select name="type" required defaultValue={String(dialog.record?.type ?? assetTypes[0])}>{assetTypes.map((value) => <option key={value}>{value}</option>)}</select></label>
              <label className={styles.field}>Criticidade<select name="criticality" required defaultValue={String(dialog.record?.criticality ?? "Media")}>{criticalities.map((value) => <option key={value}>{value}</option>)}</select></label>
              <label className={styles.field}>Sensibilidade<select name="sensitivity" required defaultValue={String(dialog.record?.sensitivity ?? "Interno")}>{sensitivities.map((value) => <option key={value} value={value}>{label(value)}</option>)}</select></label>
              <label className={`${styles.field} ${styles.wide}`}>Finalidade<input name="purpose" required defaultValue={String(dialog.record?.purpose ?? "")} /></label>
              <label className={styles.field}>Retenção<input name="retention" required defaultValue={String(dialog.record?.retention ?? "")} /></label>
              <label className={styles.field}>Base legal<input name="legal_basis" required defaultValue={String(dialog.record?.legal_basis ?? "")} /></label>
              <label className={`${styles.check} ${styles.wide}`}><input name="personal_data" type="checkbox" defaultChecked={Boolean(dialog.record?.personal_data)} /> Este ativo contém dados pessoais</label>
            </>}
          </div>
          <footer className={styles.modalFooter}><button type="button" className={styles.secondary} onClick={() => setDialog(null)}>Cancelar</button><button type="submit" className={styles.primary} disabled={isSaving}>{isSaving ? "Salvando..." : "Salvar"}</button></footer>
        </form>
      </div>}
    </section>
  );
}
