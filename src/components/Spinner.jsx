import styles from './Spinner.module.css';

export default function Spinner({ size = 28, label }) {
  return (
    <div className={styles.wrap} role="status" aria-live="polite">
      <span className={styles.ring} style={{ width: size, height: size }} aria-hidden="true" />
      {label ? <span className={styles.label}>{label}</span> : <span className="visually-hidden">Загрузка…</span>}
    </div>
  );
}

/** Индикатор загрузки страницы (для Suspense). */
export function PageLoader() {
  return (
    <div className={styles.page}>
      <Spinner size={40} label="Загрузка…" />
    </div>
  );
}
