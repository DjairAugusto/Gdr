"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { acceptInvitationAction } from "@/app/actions/auth";

import styles from "./invitation.module.css";

export function InvitationScreen({ token, email }: { token: string; email: string }) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password !== confirmation) {
      setError("As senhas não conferem.");
      return;
    }

    setIsSaving(true);
    const result = await acceptInvitationAction({
      token,
      email,
      password,
      password_confirmation: confirmation,
    });
    setIsSaving(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setAccepted(true);
  }

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <p className={styles.eyebrow}>Governance Hub</p>
        <h1>{accepted ? "Convite aceito" : "Ativar acesso"}</h1>
        {accepted ? (
          <>
            <p className={styles.description}>Sua senha foi definida. Agora você pode entrar com {email}.</p>
            <Link href="/login" className={styles.submit}>Ir para o login</Link>
          </>
        ) : token && email ? (
          <form onSubmit={submit}>
            <p className={styles.description}>Crie uma senha para ativar o acesso da conta {email}.</p>
            <label>Nova senha<input type="password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" /></label>
            <label>Confirme a senha<input type="password" minLength={8} required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="new-password" /></label>
            {error && <p role="alert" className={styles.error}>{error}</p>}
            <button type="submit" className={styles.submit} disabled={isSaving}>{isSaving ? "Ativando..." : "Definir senha"}</button>
          </form>
        ) : (
          <p role="alert" className={styles.error}>O link de convite está incompleto ou inválido.</p>
        )}
      </section>
    </main>
  );
}
