"use client";

import type { FormEvent } from "react";
import { useState, useTransition } from "react";

import { submitOnboarding } from "@/app/actions/onboarding";
import { BackButton, PrimaryButton } from "@/components/buttons";
import { FieldError } from "@/components/fields";
import { useOnboarding } from "@/features/onboarding/onboarding-context";

import styles from "./steps.module.css";

export function DoneStep({ onBack }: { onBack: () => void }) {
  const { signup, org, area, domain, team } = useOnboarding();
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const summary = [
    { label: "Organização", value: org.name },
    { label: "Área", value: area.name },
    { label: "Domínio", value: domain.name },
    { label: "Equipe", value: team.memberName ? `${team.memberName} · ${team.memberRole}` : "—" },
  ];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    startTransition(async () => {
      const result = await submitOnboarding({
        usuario: {
          name: signup.name,
          email: signup.email,
          password: signup.password,
        },
        organizacao: {
          cnpj: org.cnpj,
          nome: org.name,
          setor: org.sector,
          porte: org.size,
          cnae: org.cnae,
        },
        area: { nome: area.name },
        dominio: { nome: domain.name, descricao: domain.description },
        equipe: {
          name: team.memberName,
          email: team.memberEmail,
          papel: team.memberRole,
        },
      });

      if (result && !result.ok) {
        setFormError(result.error ?? "Não foi possível concluir o onboarding. Tente novamente.");
      }
    });
  }

  return (
    <>
      <div className="form-heading compact padded">
        <h2>Configuração concluída</h2>
        <p>Revise o resumo e envie sua configuração para começar a governança.</p>
      </div>

      <div className={styles.summaryCard}>
        <div className={styles.summaryHeader}>Resumo</div>
        <dl className={styles.summaryList}>
          {summary.map((item) => (
            <div key={item.label} className={styles.summaryRow}>
              <dt>{item.label}</dt>
              <dd>{item.value || "—"}</dd>
            </div>
          ))}
        </dl>
      </div>

      {formError && <FieldError message={formError} />}

      <form className={styles.buttonRow} onSubmit={handleSubmit} noValidate>
        <BackButton onClick={onBack} label="Voltar" />
        <PrimaryButton type="submit">
          {isPending ? "Enviando…" : "Concluir configuração"}
        </PrimaryButton>
      </form>
    </>
  );
}