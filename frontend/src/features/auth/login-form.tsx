"use client";

import type { FormEvent } from "react";
import { useState, useTransition } from "react";

import Link from "next/link";

import { loginAction } from "@/app/actions/auth";
import { Brand } from "@/components/brand";
import { PrimaryButton } from "@/components/buttons";
import { FieldError, TextField } from "@/components/fields";

import styles from "./login-form.module.css";

export function LoginForm({
  onClose,
  onCreate,
  notice,
}: {
  onClose?: () => void;
  onCreate?: () => void;
  notice?: string;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const formData = new FormData();
    formData.set("email", email);
    formData.set("password", password);

    startTransition(async () => {
      const result = await loginAction(formData);
      if (!result.ok) {
        setError(result.error ?? "Não foi possível entrar. Tente novamente.");
      }
    });
  }

  return (
    <>
      <div className="auth-header">
        <Brand dark />
        {onClose ? (
          <button type="button" className="close-btn" aria-label="Fechar login" onClick={onClose}>
            ×
          </button>
        ) : (
          <Link href="/" className="close-btn" aria-label="Voltar para o início">
            ×
          </Link>
        )}
      </div>

      <div className="form-heading compact">
        <h2>Bem-vindo de volta</h2>
        <p>Acesse sua conta para continuar a governança dos seus dados.</p>
      </div>

      {notice && <p role="status">{notice}</p>}
      {error && <FieldError message={error} />}

      <form className="form-stack" onSubmit={handleSubmit}>
        <TextField
          id="login-email"
          label="E-mail"
          value={email}
          onChange={setEmail}
          placeholder="voce@empresa.com.br"
          type="email"
          autoComplete="email"
        />
        <TextField
          id="login-password"
          label="Senha"
          value={password}
          onChange={setPassword}
          placeholder="••••••••"
          type="password"
          autoComplete="current-password"
        />
        <PrimaryButton type="submit">{isPending ? "Entrando…" : "Entrar"}</PrimaryButton>
      </form>

      <p className={styles.mutedLink}>
        Ainda não tem conta?{" "}
        {onCreate ? (
          <button type="button" className={styles.textLink} onClick={onCreate}>
            Criar conta
          </button>
        ) : (
          <Link href="/onboarding" className={styles.textLink}>
            Criar conta
          </Link>
        )}
      </p>
    </>
  );
}
