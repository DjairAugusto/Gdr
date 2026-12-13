"use client";

import type { FormEvent } from "react";
import { useState } from "react";

import { BackButton, PrimaryButton } from "@/components/buttons";
import { TextField } from "@/components/fields";
import { useOnboarding } from "@/features/onboarding/onboarding-context";
import type { AreaData } from "@/lib/types";

import styles from "./steps.module.css";

export function AreaStep({
  onNext,
  onBack,
}: {
  onNext: () => void;
  onBack: () => void;
}) {
  const { area, setArea } = useOnboarding();
  const [form, setForm] = useState<AreaData>(area);
  const [errors, setErrors] = useState<Partial<Record<keyof AreaData, string>>>({});

  function validate(): Partial<Record<keyof AreaData, string>> {
    const next: Partial<Record<keyof AreaData, string>> = {};

    if (!form.name.trim()) next.name = "Informe o nome da área.";
    if (!form.owner.trim()) next.owner = "Informe o Data Owner responsável.";

    return next;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      setArea(form);
      onNext();
    }
  }

  return (
    <>
      <div className="form-heading compact padded">
        <h2>Cadastre a área</h2>
        <p>Defina a área responsável pela governança e sua liderança.</p>
      </div>

      <form className="form-stack" onSubmit={handleSubmit}>
        <TextField
          id="area-name"
          label="Nome da área"
          value={form.name}
          onChange={(value) => setForm((current) => ({ ...current, name: value }))}
          placeholder="Dados Mestres, BI, Vendas, Financeiro"
          error={errors.name}
        />

        <TextField
          id="area-owner"
          label="Data Owner"
          value={form.owner}
          onChange={(value) => setForm((current) => ({ ...current, owner: value }))}
          placeholder="Nome do responsável"
          error={errors.owner}
        />

        <div className={styles.buttonRow}>
          <BackButton onClick={onBack} label="Voltar" />
          <PrimaryButton type="submit">Continuar</PrimaryButton>
        </div>
      </form>
    </>
  );
}