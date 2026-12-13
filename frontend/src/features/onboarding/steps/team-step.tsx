"use client";

import { useEffect, useState, type FormEvent } from "react";

import { BackButton, PrimaryButton } from "@/components/buttons";
import { FieldError, SelectField, TextField } from "@/components/fields";
import { useOnboarding } from "@/features/onboarding/onboarding-context";
import type { Papel, TeamData } from "@/lib/types";

import styles from "./steps.module.css";

export function TeamStep({
  onNext,
  onBack,
}: {
  onNext: () => void;
  onBack: () => void;
}) {
  const { team, setTeam, signup } = useOnboarding();
  const [form, setForm] = useState<TeamData>(team);
  const [errors, setErrors] = useState<Partial<Record<keyof TeamData, string>>>({});

  const [papeis, setPapeis] = useState<Papel[]>([]);
  const [carregandoPapeis, setCarregandoPapeis] = useState(true);
  const [erroPapeis, setErroPapeis] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;

    async function carregarPapeis() {
      try {
        const response = await fetch("/api/papeis");
        if (!response.ok) {
          throw new Error(`Falha ao carregar papéis (${response.status}).`);
        }
        const dados: Papel[] = await response.json();
        if (ativo) {
          setPapeis(dados);
          setErroPapeis(null);
        }
      } catch {
        if (ativo) {
          setErroPapeis("Não foi possível carregar os papéis. Tente recarregar a página.");
        }
      } finally {
        if (ativo) {
          setCarregandoPapeis(false);
        }
      }
    }

    carregarPapeis();

    return () => {
      ativo = false;
    };
  }, []);

  function validate(): Partial<Record<keyof TeamData, string>> {
    const next: Partial<Record<keyof TeamData, string>> = {};

    if (!form.memberName.trim()) next.memberName = "Informe o nome do responsável.";
    if (!form.memberEmail.trim()) next.memberEmail = "Informe o e-mail da pessoa.";
    else if (!/^\S+@\S+\.\S+$/.test(form.memberEmail.trim())) next.memberEmail = "E-mail inválido.";
    else if (form.memberEmail.trim().toLowerCase() === signup.email.trim().toLowerCase()) {
      next.memberEmail = "O e-mail da equipe deve ser diferente do e-mail da conta.";
    }
    if (!form.memberRole.trim()) next.memberRole = "Informe a função.";

    return next;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      setTeam(form);
      onNext();
    }
  }

  return (
    <>
      <div className="form-heading compact padded">
        <h2>Quem vai liderar?</h2>
        <p>Defina a pessoa responsável pela execução do domínio e sua função.</p>
      </div>

      <form className="form-stack" onSubmit={handleSubmit}>
        <TextField
          id="team-name"
          label="Nome do responsável"
          value={form.memberName}
          onChange={(value) => setForm((current) => ({ ...current, memberName: value }))}
          placeholder="Helena Prado"
          error={errors.memberName}
        />

        <TextField
          id="team-email"
          label="E-mail"
          value={form.memberEmail}
          onChange={(value) => setForm((current) => ({ ...current, memberEmail: value }))}
          placeholder="helena@empresa.com.br"
          type="email"
          autoComplete="email"
          error={errors.memberEmail}
        />

        <SelectField
          id="team-role"
          label="Função"
          value={form.memberRole}
          onChange={(value) => setForm((current) => ({ ...current, memberRole: value }))}
          options={papeis.map((papel) => papel.nome)}
          placeholder={
            erroPapeis
              ? "Erro ao carregar papéis"
              : carregandoPapeis
                ? "Carregando papéis…"
                : "Selecione a função"
          }
          error={errors.memberRole}
        />
        <FieldError message={erroPapeis ?? undefined} />

        <div className={styles.buttonRow}>
          <BackButton onClick={onBack} label="Voltar" />
          <PrimaryButton type="submit">Finalizar</PrimaryButton>
        </div>
      </form>
    </>
  );
}