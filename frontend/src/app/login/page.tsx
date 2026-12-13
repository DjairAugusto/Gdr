import { LoginForm } from "@/features/auth/login-form";

import styles from "./login.module.css";

export default function LoginPage({
  searchParams,
}: {
  searchParams?: { accountCreated?: string };
}) {
  const notice =
    searchParams?.accountCreated === "1"
      ? "Conta criada. Entre com o e-mail e a senha cadastrados."
      : undefined;

  return (
    <div className={styles.authPage}>
      <div className="auth-card">
        <LoginForm notice={notice} />
      </div>
    </div>
  );
}
