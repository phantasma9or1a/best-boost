import { Navigate, useLocation } from 'react-router-dom';
import { Lock } from 'lucide-react';
import Button from './Button';
import Card from './Card';
import { useAuth } from '../hooks/useAuth';
import { ROLE_LABELS } from '../data/constants';
import styles from './ProtectedRoute.module.css';

/**
 * <ProtectedRoute roles={['admin']}>…</ProtectedRoute>
 * Гость -> редирект на /login (с возвратом после входа).
 * Не та роль -> экран «Недостаточно прав».
 */
export default function ProtectedRoute({ roles, children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (roles && !roles.includes(user.role)) {
    const allowed = roles.map((r) => ROLE_LABELS[r] || r).join(' / ');
    return (
      <section className={`container ${styles.wrap}`}>
        <Card padding="lg" className={styles.card}>
          <span className={styles.icon}>
            <Lock size={28} aria-hidden="true" />
          </span>
          <h1 className={styles.title}>Недостаточно прав</h1>
          <p className={styles.text}>
            Эта страница доступна только для роли: <strong>{allowed}</strong>. Вы вошли как{' '}
            <strong>{ROLE_LABELS[user.role]}</strong>.
          </p>
          <Button to="/" variant="secondary">
            На главную
          </Button>
        </Card>
      </section>
    );
  }

  return children;
}
