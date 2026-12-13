export function Mark({ dark = false }: { dark?: boolean }) {
  return (
    <img
      className="mark"
      src={dark ? "/imgs/logo-fundoclaro.png" : "/imgs/logo-fundoescuro.png"}
      alt=""
      aria-hidden="true"
    />
  );
}

export function Brand({ dark = false }: { dark?: boolean }) {
  return (
    <div className={`brand ${dark ? "brand-dark" : ""}`}>
      <Mark dark={dark} />
      <span>Governance Hub</span>
    </div>
  );
}
