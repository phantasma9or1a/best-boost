import styles from './Toggle.module.css';

/** Переключатель-строка. aside — правый текст (например, надбавка к цене). */
export default function Toggle({ checked, onChange, label, hint, aside }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={`${styles.row} ${checked ? styles.on : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className={styles.track} aria-hidden="true">
        <span className={styles.thumb} />
      </span>
      <span className={styles.text}>
        <span className={styles.label}>{label}</span>
        {hint && <span className={styles.hint}>{hint}</span>}
      </span>
      {aside && <span className={`${styles.aside} tabular`}>{aside}</span>}
    </button>
  );
}
