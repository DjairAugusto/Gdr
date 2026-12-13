"use client";

import type { FormEvent } from "react";
import { useState } from "react";

import { BackButton, PrimaryButton } from "@/components/buttons";
import { TextAreaField, TextField } from "@/components/fields";
import { useOnboarding } from "@/features/onboarding/onboarding-context";
import type { DomainData } from "@/lib/types";

import styles from "./steps.module.css";

export function DomainStep({
  onNext,
  onBack,
}: {
  onNext: () => void;
  onBack: () => void;
}) {
  const { domain, setDomain } = useOnboarding();
  const [form, setForm] = useState<DomainData>(domain);
  const [errors, setErrors] = useState<Partial<Record<keyof DomainData, string>>>({});

  function validate(): Partial<Record<keyof DomainData, string>> {
    const next: Partial<Record<keyof DomainData, string>> = {};

    if (!form.name.trim()) next.name = "Informe o nome do domínio.";
    if (!form.description.trim()) next.description = "Descreva brevemente o domínio.";

    return next;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      setDomain(form);
      onNext();
    }
  }

  return (
    <>
      <div className="form-heading compact padded">
        <h2>Defina o domínio</h2>
        <p>Descreva a região de dados e o objetivo principal deste domínio.</p>
      </div>

      <form className="form-stack" onSubmit={handleSubmit}>
        <TextField
          id="domain-name"
          label="Nome do domínio"
          value={form.name}
          onChange={(value) => setForm((current) => ({ ...current, name: value }))}
          placeholder="CRM, Locação, Financeiro, Dados Pessoais"
          error={errors.name}
        />

        <TextAreaField
          id="domain-description"
          label="Descrição"
          value={form.description}
          onChange={(value) => setForm((current) => ({ ...current, description: value }))}
          placeholder="Descreva o uso, a finalidade e o tipo de dados deste domínio."
          error={errors.description}
        />

        <div className={styles.buttonRow}>
          <BackButton onClick={onBack} label="Voltar" />
          <PrimaryButton type="submit">Continuar</PrimaryButton>
        </div>
      </form>
    </>
  );
}