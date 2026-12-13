"use client";

import type { FormEvent } from "react";
import { useState } from "react";

import { BackButton, PrimaryButton } from "@/components/buttons";
import { TextField } from "@/components/fields";
import { useOnboarding } from "@/features/onboarding/onboarding-context";

import styles from "./steps.module.css";

export function SignupStep({
  onNext,
  onBack,
}: {
  onNext: () => void;
  onBack: () => void;
}) {
  const { signup, setSignup } = useOnboarding();
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({});

  function validate() {
    const next: { name?: string; email?: string; password?: string } = {};
    if (!signup.name.trim()) next.name = "Informe seu nome completo.";
    if (!signup.email.trim()) next.email = "Informe seu e-mail corporativo.";
    else if (!/^\S+@\S+\.\S+$/.test(signup.email.trim())) next.email = "E-mail inválido.";
    if (!signup.password) next.password = "Informe sua senha.";
    else if (signup.password.length < 8) next.password = "A senha deve ter no mínimo 8 caracteres.";

    return next;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) onNext();
  }

  return (
    <>
      <div className="form-heading compact">
        <h2>Crie sua conta</h2>
        <p>Configure o acesso da sua equipe e comece a governar dados com clareza.</p>
      </div>

      <form className="form-stack" onSubmit={handleSubmit}>
        <TextField
          id="signup-name"
          label="Nome completo"
          value={signup.name}
          onChange={(value) => setSignup({ ...signup, name: value })}
          placeholder="Maria da Silva"
          error={errors.name}
        />

        <TextField
          id="signup-email"
          label="E-mail corporativo"
          value={signup.email}
          onChange={(value) => setSignup({ ...signup, email: value })}
          placeholder="maria@empresa.com.br"
          type="email"
          autoComplete="email"
          error={errors.email}
        />

        <TextField
          id="signup-password"
          label="Senha"
          value={signup.password}
          onChange={(value) => setSignup({ ...signup, password: value })}
          placeholder="Crie uma senha"
          type="password"
          autoComplete="new-password"
          error={errors.password}
        />

        <div className={styles.buttonRow}>
          <BackButton onClick={onBack} label="Voltar" />
          <PrimaryButton type="submit">Continuar</PrimaryButton>
        </div>
      </form>
    </>
  );
}