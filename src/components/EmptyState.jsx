import styles from './EmptyState.module.css';

export default function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className={styles.wrap}>
      {Icon && (
        <span className={styles.icon}>
          <Icon size={28} aria-hidden="true" />
        </span>
      )}
      <h3 className={styles.title}>{title}</h3>
      {text && <p className={styles.text}>{text}</p>}
      {action}
    </div>
  );
}
