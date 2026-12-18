import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, MessageSquareText, PenLine, Star } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import Field from '../components/Field';
import ProgressBar from '../components/ProgressBar';
import ReviewCard from '../components/ReviewCard';
import StarRating from '../components/StarRating';
import { GAMES, getGameById } from '../data/games';
import { useAuth } from '../hooks/useAuth';
import { useOrders } from '../hooks/useOrders';
import { useToast } from '../hooks/useToast';
import useForm from '../hooks/useForm';
import useReviews from '../hooks/useReviews';
import { validateReview } from '../utils/validation';
import { plural } from '../utils/format';
import { wait } from '../utils/delay';
import styles from './Reviews.module.css';

const RATING_FILTERS = [0, 5, 4, 3, 2, 1];
const TEXT_LIMIT = 500;

/** Форма отзыва: доступна клиенту, у которого есть хотя бы один выполненный заказ. */
function ReviewForm({ doneGameIds, onSubmit }) {
  const { success } = useToast();
  const form = useForm({ gameId: doneGameIds[0] || '', rating: 0, text: '' }, validateReview);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    form.setSubmitted(true);
    if (!form.isValid) return;
    setLoading(true);
    await wait(400);
    onSubmit(form.values);
    setLoading(false);
    success('Спасибо! Ваш отзыв опубликован');
    form.reset({ gameId: doneGameIds[0] || '', rating: 0, text: '' });
  };

  const ratingError = form.submitted ? form.errors.rating : undefined;

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <Field id="review-game" as="select" label="Игра" {...form.bind('gameId')}>
        {doneGameIds.map((id) => (
          <option key={id} value={id}>
            {getGameById(id)?.name || id}
          </option>
        ))}
      </Field>

      <div className={styles.ratingField}>
        <span className={styles.ratingLabel}>Ваша оценка</span>
        <StarRating
          size={28}
          value={form.values.rating}
          onChange={(rating) => form.setValues((v) => ({ ...v, rating }))}
        />
        {ratingError && (
          <p className={styles.error} role="alert">
            {ratingError}
          </p>
        )}
      </div>

      <Field
        id="review-text"
        as="textarea"
        label="Ваш отзыв"
        placeholder="Как прошёл заказ? Что понравилось, что можно улучшить?"
        rows={4}
        maxLength={TEXT_LIMIT}
        hint={`${form.values.text.length}/${TEXT_LIMIT}`}
        {...form.bind('text')}
      />

      <Button type="submit" loading={loading} icon={PenLine}>
        Опубликовать отзыв
      </Button>
    </form>
  );
}

export default function Reviews() {
  const { user } = useAuth();
  const { orders } = useOrders();
  const { reviews, addReview } = useReviews();

  const [gameFilter, setGameFilter] = useState('all');
  const [ratingFilter, setRatingFilter] = useState(0);

  // Статистика считается по всем отзывам, а не по отфильтрованным
  const stats = useMemo(() => {
    const total = reviews.length;
    const counts = [0, 0, 0, 0, 0, 0];
    reviews.forEach((r) => {
      counts[r.rating] += 1;
    });
    const average = total ? reviews.reduce((s, r) => s + r.rating, 0) / total : 0;
    return { total, counts, average };
  }, [reviews]);

  const filtered = useMemo(
    () =>
      reviews.filter(
        (r) => (gameFilter === 'all' || r.gameId === gameFilter) && (!ratingFilter || r.rating === ratingFilter),
      ),
    [reviews, gameFilter, ratingFilter],
  );

  // Игры из выполненных заказов клиента
  const doneGameIds = useMemo(() => {
    if (!user || user.role !== 'client') return [];
    return [...new Set(orders.filter((o) => o.userId === user.id && o.status === 'done').map((o) => o.gameId))];
  }, [orders, user]);

  const handleAdd = ({ gameId, rating, text }) =>
    addReview({ userId: user.id, author: user.name, gameId, rating, text });

  const resetFilters = () => {
    setGameFilter('all');
    setRatingFilter(0);
  };

  let formBlock;
  if (!user) {
    formBlock = (
      <EmptyState
        icon={Lock}
        title="Войдите, чтобы оставить отзыв"
        text="Отзывы могут оставлять клиенты с выполненным заказом."
        action={
          <Button to="/login" size="sm">
            Войти
          </Button>
        }
      />
    );
  } else if (user.role !== 'client') {
    formBlock = (
      <EmptyState
        icon={MessageSquareText}
        title="Отзывы оставляют клиенты"
        text="Вы вошли как сотрудник сервиса, поэтому форма отзыва недоступна."
      />
    );
  } else if (doneGameIds.length === 0) {
    formBlock = (
      <EmptyState
        icon={MessageSquareText}
        title="Отзыв можно оставить после выполненного заказа"
        text="Как только бустер завершит ваш заказ, здесь появится форма отзыва."
        action={
          <Link to="/dashboard" className={styles.link}>
            К моим заказам
          </Link>
        }
      />
    );
  } else {
    formBlock = <ReviewForm doneGameIds={doneGameIds} onSubmit={handleAdd} />;
  }

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.head}>
        <h1>
          Отзывы <span className="accent">клиентов</span>
        </h1>
        <p>Честные оценки тех, кто уже поднял рейтинг с Best Boost.</p>
      </div>

      <div className={styles.top}>
        <Card padding="md" className={styles.summary}>
          <div className={styles.avg}>
            <span className={`${styles.avgNum} tabular`}>
              {stats.total ? stats.average.toFixed(1).replace('.', ',') : '—'}
            </span>
            <StarRating value={stats.average} size={20} />
            <span className={styles.avgNote}>
              {stats.total} {plural(stats.total, ['отзыв', 'отзыва', 'отзывов'])}
            </span>
          </div>
          <ul className={styles.dist} aria-label="Распределение оценок">
            {[5, 4, 3, 2, 1].map((star) => (
              <li key={star}>
                <span className={`${styles.distStar} tabular`}>
                  {star} <Star size={12} fill="currentColor" aria-hidden="true" />
                </span>
                <ProgressBar
                  value={stats.total ? (stats.counts[star] / stats.total) * 100 : 0}
                  showValue={false}
                  size="sm"
                  ariaLabel={`${star} звёзд`}
                />
                <span className={`${styles.distCount} tabular`}>{stats.counts[star]}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card padding="md" className={styles.formCard}>
          <h2 className={styles.formTitle}>Оставить отзыв</h2>
          {formBlock}
        </Card>
      </div>

      <section aria-labelledby="list-title" className={styles.listSection}>
        <div className={styles.filters}>
          <h2 id="list-title" className={styles.listTitle}>
            Все отзывы
          </h2>
          <div className={styles.filterControls}>
            <div className={styles.gameSelect}>
              <Field
                id="filter-game"
                as="select"
                label="Игра"
                value={gameFilter}
                onChange={(e) => setGameFilter(e.target.value)}
              >
                <option value="all">Все игры</option>
                {GAMES.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </Field>
            </div>
            <div className={styles.ratingFilter} role="group" aria-label="Фильтр по оценке">
              {RATING_FILTERS.map((r) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={ratingFilter === r}
                  className={`${styles.chip} ${ratingFilter === r ? styles.chipActive : ''}`}
                  onClick={() => setRatingFilter(r)}
                >
                  {r === 0 ? (
                    'Все оценки'
                  ) : (
                    <>
                      {r} <Star size={13} fill="currentColor" aria-hidden="true" />
                    </>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className={styles.found} aria-live="polite">
          Найдено: <b className="tabular">{filtered.length}</b>
        </p>

        {filtered.length === 0 ? (
          <EmptyState
            icon={Star}
            title="Отзывов с такими параметрами нет"
            text="Попробуйте выбрать другую игру или оценку."
            action={
              <Button variant="secondary" size="sm" onClick={resetFilters}>
                Сбросить фильтры
              </Button>
            }
          />
        ) : (
          <div className={styles.grid}>
            {filtered.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
