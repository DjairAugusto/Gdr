import styles from "./brand.module.css";

export function Mark({ dark = false }: { dark?: boolean }) {
  return (
    <img
      className={styles.mark}
      src={dark ? "/imgs/logo-fundoclaro.png" : "/imgs/logo-fundoescuro.png"}
      alt=""
      aria-hidden="true"
    />
  );
}

export function Brand({ dark = false }: { dark?: boolean }) {
  return (
    <div className={`${styles.brand} ${dark ? styles.brandDark : ""}`}>
      <Mark dark={dark} />
      <span>Governance Hub</span>
    </div>
  );
}