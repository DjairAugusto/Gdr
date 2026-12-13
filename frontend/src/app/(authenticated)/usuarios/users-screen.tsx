"use client";

import { useState, type FormEvent } from "react";

import { inviteUser, loadUsers, updateUser } from "@/app/actions/governance";
import type { UserManagementData } from "@/lib/governance";

import styles from "../management.module.css";

export function UsersScreen({
  initialData,
  currentUserId,
  canManage,
}: {
  initialData: UserManagementData;
  currentUserId: number;
  canManage: boolean;
}) {
  const [data, setData] = useState(initialData);
  const [isInviting, setIsInviting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function submitInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setIsSaving(true);
    setError("");
    setMessage("");
    const result = await inviteUser({
      name: String(form.get("name") ?? "").trim(),
      email: String(form.get("email") ?? "").trim(),
      role_id: Number(form.get("role_id")),
      area_id: Number(form.get("area_id")),
    });
    if (!result.ok) {
      setIsSaving(false);
      setError(result.error);
      return;
    }

    setMessage(result.data.mail_mode === "log"
      ? "Convite criado, mas o e-mail foi registrado apenas no log do servidor. Configure MAIL_MAILER/SMTP no deploy para enviar convites."
      : "Convite enviado. O usuário deve definir a senha pelo link recebido.");
    setIsInviting(false);
    const refreshed = await loadUsers();
    setIsSaving(false);
    if (!refreshed.ok) {
      setError(refreshed.error);
      return;
    }
    setData(refreshed.data);
  }

  async function saveUser(userId: number, form: FormData) {
    setError("");
    const result = await updateUser(userId, {
      role_id: Number(form.get("role_id")),
      area_id: Number(form.get("area_id")),
      active: form.get("active") === "on",
    });
    if (!result.ok) {
      setError(result.error);
      return false;
    }
    const refreshed = await loadUsers();
    if (!refreshed.ok) {
      setError(refreshed.error);
      return false;
    }
    setData(refreshed.data);
    return true;
  }

  return (
    <section className={styles.page} aria-label="Usuários e perfis de acesso">
      <header className={styles.header}>
        <div><p className={styles.eyebrow}>Etapa 7 · Administração</p><h1>Usuários e perfis de acesso</h1><p className={styles.description}>Gerencie os acessos da organização, associe cada pessoa a uma área e atribua um perfil de atuação.</p></div>
        {canManage && <button type="button" className={styles.primary} onClick={() => setIsInviting(true)}>+ Convidar usuário</button>}
      </header>
      {error && <p className={styles.alert} role="alert">{error}</p>}
      {message && <p className={styles.success} role="status">{message}</p>}
      {!canManage && <p className={styles.alert}>Seu perfil pode consultar os usuários, mas somente o CDO / Comitê de Governança pode alterar acessos.</p>}
      <div className={styles.card}>
        {data.users.length ? <table className={styles.table}>
          <thead><tr><th>Usuário</th><th>Perfil de acesso</th><th>Área</th><th>Status</th>{canManage && <th>Ação</th>}</tr></thead>
          <tbody>{data.users.map((user) => <tr key={user.id}>
            <td><strong>{user.name}</strong><br />{user.email}</td>
            <td>{canManage && user.id !== currentUserId ? <select aria-label={`Perfil de ${user.name}`} defaultValue={user.role_id} form={`user-${user.id}`} name="role_id">{data.roles.map((role) => <option key={role.id} value={role.id}>{role.nome}</option>)}</select> : user.role}</td>
            <td>{canManage && user.id !== currentUserId ? <select aria-label={`Área de ${user.name}`} defaultValue={user.area_id ?? ""} form={`user-${user.id}`} name="area_id"><option value="" disabled>Selecione</option>{data.areas.map((area) => <option key={area.id} value={area.id}>{area.nome}</option>)}</select> : user.area ?? "Não definida"}</td>
            <td>{user.active ? "Ativo" : "Inativo"}</td>
            {canManage && <td>{user.id !== currentUserId ? <form id={`user-${user.id}`} onSubmit={async (event) => { event.preventDefault(); const form = new FormData(event.currentTarget); const saved = await saveUser(user.id, form); if (saved) setMessage("Acesso atualizado."); }}><label><input type="checkbox" name="active" defaultChecked={user.active} /> Ativo</label><button type="submit" className={styles.quiet}>Salvar</button></form> : <span>Seu acesso</span>}</td>}
          </tr>)}</tbody>
        </table> : <p className={styles.empty}>Nenhum usuário cadastrado nesta organização.</p>}
      </div>
      {isInviting && <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsInviting(false); }}>
        <form className={styles.modal} onSubmit={submitInvite} role="dialog" aria-modal="true" aria-labelledby="invite-title">
          <header className={styles.modalHeader}><div><h2 id="invite-title">Convidar usuário</h2><p>O convite será enviado para o e-mail informado; o usuário definirá a senha ao aceitá-lo.</p></div><button type="button" className={styles.close} onClick={() => setIsInviting(false)} aria-label="Fechar">×</button></header>
          <div className={styles.formGrid}>
            <label className={`${styles.field} ${styles.wide}`}>Nome<input name="name" required autoFocus /></label>
            <label className={`${styles.field} ${styles.wide}`}>E-mail<input name="email" type="email" required /></label>
            <label className={styles.field}>Perfil<select name="role_id" required defaultValue=""><option value="" disabled>Selecione um perfil</option>{data.roles.map((role) => <option key={role.id} value={role.id}>{role.nome}</option>)}</select></label>
            <label className={styles.field}>Área<select name="area_id" required defaultValue=""><option value="" disabled>Selecione uma área</option>{data.areas.map((area) => <option key={area.id} value={area.id}>{area.nome}</option>)}</select></label>
          </div>
          <footer className={styles.modalFooter}><button type="button" className={styles.secondary} onClick={() => setIsInviting(false)}>Cancelar</button><button type="submit" className={styles.primary} disabled={isSaving}>{isSaving ? "Enviando..." : "Enviar convite"}</button></footer>
        </form>
      </div>}
    </section>
  );
}
