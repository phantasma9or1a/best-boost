import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Lock, Mail, Plus, Save, Star, User, PackageOpen } from 'lucide-react';
import Button from '../../components/Button';
import Card from '../../components/Card';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import Field from '../../components/Field';
import OrderCard from '../../components/OrderCard';
import ReviewCard from '../../components/ReviewCard';
import { OrderCardSkeleton } from '../../components/Skeleton';
import Tabs from '../../components/Tabs';
import { useAuth } from '../../hooks/useAuth';
import { useOrders } from '../../hooks/useOrders';
import { useToast } from '../../hooks/useToast';
import useDelayedReady from '../../hooks/useDelayedReady';
import useForm from '../../hooks/useForm';
import { ROLE_LABELS, STATUS_LABELS } from '../../data/constants';
import { validateProfileForm } from '../../utils/validation';
import { formatCurrency, formatDate, orderNumber } from '../../utils/format';
import { getReviews } from '../../utils/reviews';
import styles from './Dashboard.module.css';

const FILTERS = ['all', 'pending', 'in_progress', 'done', 'canceled'];

function ProfileForm() {
  const { user, updateProfile } = useAuth();
  const { success, error } = useToast();
  const form = useForm(
    { name: user.name, email: user.email, password: '', confirm: '' },
    validateProfileForm,
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    form.setSubmitted(true);
    if (!form.isValid) {
      error('Проверьте поля формы');
      return;
    }
    const { name, email, password } = form.values;
    const res = updateProfile({ name, email, password });
    if (!res.ok) {
      error(res.error);
      return;
    }
    success('Профиль обновлён');
    form.reset({ name: name.trim(), email: email.trim().toLowerCase(), password: '', confirm: '' });
  };

  return (
    <form className={styles.profileForm} onSubmit={handleSubmit} noValidate>
      <Field id="p-name" label="Имя в сервисе" icon={User} autoComplete="nickname" {...form.bind('name')} />
      <Field id="p-email" label="Email" type="email" icon={Mail} autoComplete="email" {...form.bind('email')} />
      <Field
        id="p-password"
        label="Новый пароль"
        type="password"
        icon={Lock}
        placeholder="Оставьте пустым, чтобы не менять"
        autoComplete="new-password"
        {...form.bind('password')}
      />
      <Field
        id="p-confirm"
        label="Повторите новый пароль"
        type="password"
        icon={Lock}
        autoComplete="new-password"
        {...form.bind('confirm')}
      />
      <Button type="submit" icon={Save}>
        Сохранить изменения
      </Button>
    </form>
  );
}

export default function ClientDashboard() {
  const { user, users } = useAuth();
  const { orders, cancelOrder } = useOrders();
  const { success } = useToast();
  const ready = useDelayedReady(350);

  const [tab, setTab] = useState('orders');
  const [filter, setFilter] = useState('all');
  const [cancelId, setCancelId] = useState(null);

  const myOrders = useMemo(
    () =>
      orders
        .filter((o) => o.userId === user.id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [orders, user.id],
  );

  // пересчитываем при смене вкладки, чтобы увидеть отзывы, оставленные на странице /reviews
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const myReviews = useMemo(() => getReviews().filter((r) => r.userId === user.id), [user.id, tab]);

  const counts = useMemo(() => {
    const result = { all: myOrders.length, pending: 0, in_progress: 0, done: 0, canceled: 0 };
    myOrders.forEach((o) => {
      result[o.status] += 1;
    });
    return result;
  }, [myOrders]);

  const spent = myOrders.filter((o) => o.status !== 'canceled').reduce((sum, o) => sum + o.price, 0);
  const visible = filter === 'all' ? myOrders : myOrders.filter((o) => o.status === filter);
  const boosterName = (id) => users.find((u) => u.id === id)?.name;
  const cancelTarget = myOrders.find((o) => o.id === cancelId);

  const handleCancel = () => {
    cancelOrder(cancelId);
    success(`Заказ №${orderNumber(cancelId)} отменён`);
    setCancelId(null);
  };

  const tabs = [
    { id: 'orders', label: 'Мои заказы', icon: ClipboardList, count: myOrders.length },
    { id: 'profile', label: 'Профиль', icon: User },
    { id: 'reviews', label: 'Мои отзывы', icon: Star, count: myReviews.length },
  ];

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.header}>
        <div>
          <h1>Личный кабинет</h1>
          <p className={styles.sub}>
            {user.name} · {ROLE_LABELS[user.role]}
          </p>
        </div>
        <div className={styles.headerSide}>
          <div className={styles.spent}>
            <span>Потрачено</span>
            <strong className="tabular">{formatCurrency(spent)}</strong>
          </div>
          <Button to="/order" icon={Plus}>
            Новый заказ
          </Button>
        </div>
      </div>

      <Tabs tabs={tabs} active={tab} onChange={setTab} label="Разделы кабинета" />

      {/* ---------- Заказы ---------- */}
      {tab === 'orders' && (
        <div id="panel-orders" role="tabpanel" aria-labelledby="tab-orders" className={styles.panel}>
          <div className={styles.filters} role="group" aria-label="Фильтр по статусу">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                className={`${styles.filter} ${filter === f ? styles.filterActive : ''}`}
                onClick={() => setFilter(f)}
              >
                {f === 'all' ? 'Все' : STATUS_LABELS[f]}
                <span className="tabular">{counts[f]}</span>
              </button>
            ))}
          </div>

          {!ready ? (
            <div className={styles.grid}>
              <OrderCardSkeleton />
              <OrderCardSkeleton />
            </div>
          ) : myOrders.length === 0 ? (
            <EmptyState
              icon={PackageOpen}
              title="Заказов пока нет"
              text="Выберите игру, укажите ранги, и бустер возьмёт заказ в работу."
              action={
                <Button to="/order" icon={Plus}>
                  Создать первый заказ
                </Button>
              }
            />
          ) : visible.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="Нет заказов с таким статусом"
              text="Выберите другой фильтр, чтобы увидеть остальные заказы."
              action={
                <Button variant="secondary" onClick={() => setFilter('all')}>
                  Показать все
                </Button>
              }
            />
          ) : (
            <div className={styles.grid}>
              {visible.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  counterpart={
                    order.boosterId
                      ? { label: 'Бустер', name: boosterName(order.boosterId) || '—' }
                      : undefined
                  }
                >
                  {order.status === 'pending' && (
                    <Button variant="danger" size="sm" onClick={() => setCancelId(order.id)}>
                      Отменить заказ
                    </Button>
                  )}
                  {order.status === 'done' && (
                    <Button to="/reviews" variant="secondary" size="sm" icon={Star}>
                      Оставить отзыв
                    </Button>
                  )}
                </OrderCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ---------- Профиль ---------- */}
      {tab === 'profile' && (
        <div id="panel-profile" role="tabpanel" aria-labelledby="tab-profile" className={styles.panel}>
          <div className={styles.profileGrid}>
            <Card padding="md" className={styles.profileInfo}>
              <span className={styles.bigAvatar} aria-hidden="true">
                {user.name.charAt(0).toUpperCase()}
              </span>
              <h2>{user.name}</h2>
              <dl className={styles.facts}>
                <div>
                  <dt>Роль</dt>
                  <dd>{ROLE_LABELS[user.role]}</dd>
                </div>
                <div>
                  <dt>В сервисе с</dt>
                  <dd>{formatDate(user.createdAt)}</dd>
                </div>
                <div>
                  <dt>Заказов оформлено</dt>
                  <dd className="tabular">{myOrders.length}</dd>
                </div>
              </dl>
            </Card>
            <Card padding="md">
              <h2 className={styles.cardTitle}>Данные аккаунта</h2>
              <ProfileForm key={user.id} />
            </Card>
          </div>
        </div>
      )}

      {/* ---------- Отзывы ---------- */}
      {tab === 'reviews' && (
        <div id="panel-reviews" role="tabpanel" aria-labelledby="tab-reviews" className={styles.panel}>
          {myReviews.length === 0 ? (
            <EmptyState
              icon={Star}
              title="Вы ещё не оставляли отзывов"
              text="После выполненного заказа можно оставить отзыв на странице отзывов."
              action={
                <Link to="/reviews" className={styles.textLink}>
                  Перейти к отзывам
                </Link>
              }
            />
          ) : (
            <div className={styles.grid}>
              {myReviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Отменить заказ?"
        text={
          cancelTarget
            ? `Заказ №${orderNumber(cancelTarget.id)} (${cancelTarget.gameName}, ${cancelTarget.currentRank} → ${cancelTarget.targetRank}) будет отменён. Это действие нельзя отменить.`
            : ''
        }
        confirmLabel="Отменить заказ"
        cancelLabel="Оставить"
        onConfirm={handleCancel}
        onClose={() => setCancelId(null)}
      />
    </div>
  );
}
