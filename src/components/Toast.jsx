import { useEffect } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import styles from './Toast.module.css';

const ICONS = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

function ToastItem({ toast, onClose }) {
  const { id, message, type, duration } = toast;
  const Icon = ICONS[type] || Info;

  useEffect(() => {
    const timer = setTimeout(() => onClose(id), duration);
    return () => clearTimeout(timer);
  }, [id, duration, onClose]);

  return (
    <div
      className={`${styles.toast} ${styles[type] || styles.info}`}
      role={type === 'error' ? 'alert' : 'status'}
      style={{ '--duration': `${duration}ms` }}
    >
      <Icon className={styles.icon} size={20} aria-hidden="true" />
      <p className={styles.message}>{message}</p>
      <button
        type="button"
        className={styles.close}
        onClick={() => onClose(id)}
        aria-label="Закрыть уведомление"
      >
        <X size={16} />
      </button>
      <span className={styles.timer} aria-hidden="true" />
    </div>
  );
}

/** Контейнер уведомлений — рендерится один раз в App. */
export default function ToastContainer() {
  const { toasts, dismiss } = useToast();
  return (
    <div className={styles.container} aria-live="polite">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onClose={dismiss} />
      ))}
    </div>
  );
}
