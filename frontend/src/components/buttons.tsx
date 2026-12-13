import type { ReactNode } from "react";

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
    <button type={type} className="primary-btn" onClick={onClick}>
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
    <button type={type} className="secondary-btn" onClick={onClick}>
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
    <button type="button" className="back-btn" onClick={onClick}>
      ← {label}
    </button>
  );
}
