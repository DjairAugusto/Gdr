import { useState, type ReactNode } from "react";

import styles from "./fields.module.css";

export function FieldLabel({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return (
    <label className={styles.fieldLabel} htmlFor={htmlFor}>
      {children}
    </label>
  );
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;

  return <p className={styles.fieldError}>{message}</p>;
}

export function InputShell({
  children,
  focused,
  invalid,
}: {
  children: ReactNode;
  focused: boolean;
  invalid: boolean;
}) {
  return (
    <div
      className={`${styles.fieldShell} ${focused ? styles.focused : ""} ${invalid ? styles.invalid : ""}`}
    >
      {children}
    </div>
  );
}

export function TextField({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  autoComplete,
  error,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: "text" | "email" | "password";
  autoComplete?: string;
  error?: string;
}) {
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  return (
    <div className={styles.inputGroup}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <InputShell focused={focused} invalid={Boolean(error)}>
        <input
          id={id}
          type={isPassword && showPassword ? "text" : type}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => onChange(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {isPassword && (
          <button
            type="button"
            className={styles.passwordToggle}
            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            onClick={() => setShowPassword((current) => !current)}
          >
            {showPassword ? "◉" : "◌"}
          </button>
        )}
      </InputShell>
      {error && <FieldError message={error} />}
    </div>
  );
}

export function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  placeholder,
  optionLabel,
  error,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder: string;
  /** Rótulo exibido por opção (padrão: o próprio valor). Útil quando o value é um código e o rótulo é descritivo. */
  optionLabel?: (value: string) => string;
  error?: string;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <div className={styles.inputGroup}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <InputShell focused={focused} invalid={Boolean(error)}>
        <select
          id={id}
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => onChange(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {optionLabel ? optionLabel(option) : option}
            </option>
          ))}
        </select>
      </InputShell>
      {error && <FieldError message={error} />}
    </div>
  );
}

export function TextAreaField({
  id,
  label,
  value,
  onChange,
  placeholder,
  error,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <div className={styles.inputGroup}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <InputShell focused={focused} invalid={Boolean(error)}>
        <textarea
          id={id}
          rows={4}
          value={value}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => onChange(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
      </InputShell>
      {error && <FieldError message={error} />}
    </div>
  );
}