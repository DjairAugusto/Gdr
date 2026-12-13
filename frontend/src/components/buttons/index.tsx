import type { ReactNode } from "react";

import styles from "./buttons.module.css";

export function PrimaryButton({
  children,
  onClick,
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  return (
    <button type={type} className={styles.primaryBtn} onClick={onClick}>
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  onClick,
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  return (
    <button type={type} className={styles.secondaryBtn} onClick={onClick}>
      {children}
    </button>
  );
}

export function BackButton({
  label = "Voltar",
  onClick,
}: {
  label?: string;
  onClick: () => void;
}) {
  return (
    <button type="button" className={styles.backBtn} onClick={onClick}>
      ← {label}
    </button>
  );
}