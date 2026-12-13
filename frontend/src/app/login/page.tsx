import Link from "next/link";

import { Brand } from "@/components/brand";

import styles from "./login.module.css";

export default function LoginPage() {
  return <div className={styles.authPage}><div className="auth-card">
    <div className="auth-header"><Brand dark /><Link href="/" className="close-btn" aria-label="Fechar login">×</Link></div>
    <div className="form-heading compact"><h2>Login temporariamente desativado</h2><p>A autenticação está pausada enquanto as telas do frontend são testadas.</p></div>
    <Link href="/dashboard" className="primary-button">Continuar para o frontend</Link>
  </div></div>;
}
