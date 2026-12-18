import styles from './ProgressBar.module.css';

/** Бирюзовый прогресс-бар 0–100%. label — видимая подпись, ariaLabel — только для скринридеров. */
export default function ProgressBar({ value = 0, label, ariaLabel, showValue = true, size = 'md' }) {
  const pct = Math.min(100, Math.max(0, Math.round(value)));
  return (
    <div className={styles.wrap}>
      {(label || showValue) && (
        <div className={styles.head}>
          {label && <span className={styles.label}>{label}</span>}
          {showValue && <span className={`${styles.value} tabular`}>{pct}%</span>}
        </div>
      )}
      <div
        className={`${styles.track} ${styles[size]}`}
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={ariaLabel || label || 'Прогресс выполнения'}
      >
        <div className={styles.fill} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
