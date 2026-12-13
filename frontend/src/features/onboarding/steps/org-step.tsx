"use client";

import { useEffect, useState, type FormEvent } from "react";

import { PrimaryButton } from "@/components/buttons";
import { FieldError, SelectField, TextField } from "@/components/fields";
import { sectors, sizes } from "@/features/onboarding/constants";
import { useOnboarding } from "@/features/onboarding/onboarding-context";
import type { Cnae, OrgData } from "@/lib/types";

import styles from "./steps.module.css";

export function OrgStep({ onNext }: { onNext: () => void }) {
  const { org, setOrg } = useOnboarding();
  const [form, setForm] = useState<OrgData>(org);
  const [errors, setErrors] = useState<Partial<Record<keyof OrgData, string>>>({});

  const [cnaes, setCnaes] = useState<Cnae[]>([]);
  const [carregandoCnae, setCarregandoCnae] = useState(true);
  const [erroCnae, setErroCnae] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;

    async function carregarCnaes() {
      try {
        const response = await fetch("/api/cnae");
        if (!response.ok) {
          throw new Error(`Falha ao carregar CNAE (${response.status}).`);
        }
        const dados: Cnae[] = await response.json();
        if (ativo) {
          setCnaes(dados);
          setErroCnae(null);
        }
      } catch {
        if (ativo) {
          setErroCnae("Não foi possível carregar os CNAE. Tente recarregar a página.");
        }
      } finally {
        if (ativo) {
          setCarregandoCnae(false);
        }
      }
    }

    carregarCnaes();

    return () => {
      ativo = false;
    };
  }, []);

  function validate(): Partial<Record<keyof OrgData, string>> {
    const next: Partial<Record<keyof OrgData, string>> = {};

    if (!form.name.trim()) next.name = "Informe o nome da organização.";
    if (!form.cnpj.trim()) next.cnpj = "Informe o CNPJ.";
    if (!form.sector) next.sector = "Selecione o setor.";
    if (!form.size) next.size = "Selecione o porte.";
    if (!form.cnae) next.cnae = "Selecione a atividade (CNAE).";

    return next;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      setOrg(form);
      onNext();
    }
  }

  return (
    <>
      <div className="form-heading compact padded">
        <h2>Sobre sua organização</h2>
        <p>Vamos configurar os dados base da sua empresa para iniciar a governança.</p>
      </div>

      <form className="form-stack" onSubmit={handleSubmit}>
        <TextField
          id="org-name"
          label="Nome da organização"
          value={form.name}
          onChange={(value) => setForm((current) => ({ ...current, name: value }))}
          placeholder="Companhia Brasileira de Governança"
          error={errors.name}
        />

        <TextField
          id="org-cnpj"
          label="CNPJ"
          value={form.cnpj}
          onChange={(value) => setForm((current) => ({ ...current, cnpj: value }))}
          placeholder="00.000.000/0000-00"
          error={errors.cnpj}
        />

        <SelectField
          id="org-sector"
          label="Setor"
          value={form.sector}
          onChange={(value) => setForm((current) => ({ ...current, sector: value }))}
          options={sectors}
          placeholder="Selecione o setor"
          error={errors.sector}
        />

        <SelectField
          id="org-size"
          label="Porte"
          value={form.size}
          onChange={(value) => setForm((current) => ({ ...current, size: value }))}
          options={sizes.map((size) => size.value)}
          optionLabel={(value) => sizes.find((size) => size.value === value)?.label ?? value}
          placeholder="Selecione o porte"
          error={errors.size}
        />

        <SelectField
          id="org-cnae"
          label="Atividade (CNAE)"
          value={form.cnae}
          onChange={(value) => setForm((current) => ({ ...current, cnae: value }))}
          options={cnaes.map((cnae) => cnae.id)}
          optionLabel={(id) => {
            const cnae = cnaes.find((item) => item.id === id);
            return cnae ? `${cnae.id} - ${cnae.descricao}` : id;
          }}
          placeholder={
            erroCnae
              ? "Erro ao carregar CNAE"
              : carregandoCnae
                ? "Carregando CNAE…"
                : "Selecione a atividade"
          }
          error={errors.cnae}
        />
        <FieldError message={erroCnae ?? undefined} />

        <div className={styles.buttonRow}>
          <PrimaryButton type="submit">Continuar</PrimaryButton>
        </div>
      </form>
    </>
  );
}