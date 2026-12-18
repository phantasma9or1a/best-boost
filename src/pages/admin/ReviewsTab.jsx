import { useState } from 'react';
import { MessageSquareText, Trash2 } from 'lucide-react';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import StarRating from '../../components/StarRating';
import { getGameById } from '../../data/games';
import { useToast } from '../../hooks/useToast';
import { formatDate } from '../../utils/format';
import styles from './Admin.module.css';

export default function ReviewsTab({ reviews, onRemove }) {
  const { success } = useToast();
  const [target, setTarget] = useState(null);

  return (
    <div className={styles.panel}>
      <p className={styles.found}>
        Всего отзывов: <b className="tabular">{reviews.length}</b>
      </p>

      {reviews.length === 0 ? (
        <EmptyState icon={MessageSquareText} title="Отзывов нет" text="Все отзывы удалены или ещё не добавлены." />
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Автор</th>
                <th scope="col">Игра</th>
                <th scope="col">Оценка</th>
                <th scope="col">Отзыв</th>
                <th scope="col">Дата</th>
                <th scope="col">
                  <span className="visually-hidden">Действия</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((r) => (
                <tr key={r.id}>
                  <td className={styles.name}>{r.author}</td>
                  <td className={styles.nowrap}>{getGameById(r.gameId)?.short || '—'}</td>
                  <td>
                    <StarRating value={r.rating} size={15} />
                  </td>
                  <td>
                    <span className={styles.clamp}>{r.text}</span>
                  </td>
                  <td className={`${styles.nowrap} ${styles.muted} tabular`}>{formatDate(r.createdAt)}</td>
                  <td>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      onClick={() => setTarget(r)}
                      aria-label={`Удалить отзыв пользователя ${r.author}`}
                      title="Удалить отзыв"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(target)}
        title="Удалить отзыв?"
        text={target ? `Отзыв пользователя ${target.author} будет удалён без возможности восстановления.` : ''}
        confirmLabel="Удалить"
        onConfirm={() => {
          onRemove(target.id);
          success('Отзыв удалён');
          setTarget(null);
        }}
        onClose={() => setTarget(null)}
      />
    </div>
  );
}
