import { Activity, CheckCircle2, Hourglass, XCircle } from 'lucide-react';
import { STATUS_LABELS } from '../data/constants';
import styles from './Badge.module.css';

/** tone: muted | teal | magenta | warning | success | danger */
export default function Badge({ tone = 'muted', icon: Icon, children }) {
  return (
    <span className={`${styles.badge} ${styles[tone]}`}>
      {Icon && <Icon size={13} aria-hidden="true" />}
      {children}
    </span>
  );
}

const STATUS_VIEW = {
  pending: { tone: 'warning', icon: Hourglass },
  in_progress: { tone: 'teal', icon: Activity },
  done: { tone: 'success', icon: CheckCircle2 },
  canceled: { tone: 'danger', icon: XCircle },
};

export function StatusBadge({ status }) {
  const view = STATUS_VIEW[status] || STATUS_VIEW.pending;
  return (
    <Badge tone={view.tone} icon={view.icon}>
      {STATUS_LABELS[status] || status}
    </Badge>
  );
}
