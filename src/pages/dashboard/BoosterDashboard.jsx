import { useMemo, useState } from 'react';
import { CheckCheck, Inbox, PackageOpen, Play, Swords, Trophy } from 'lucide-react';
import Button from '../../components/Button';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import OrderCard from '../../components/OrderCard';
import { OrderCardSkeleton } from '../../components/Skeleton';
import Tabs from '../../components/Tabs';
import { useAuth } from '../../hooks/useAuth';
import { useOrders } from '../../hooks/useOrders';
import { useToast } from '../../hooks/useToast';
import useDelayedReady from '../../hooks/useDelayedReady';
import { orderNumber } from '../../utils/format';
import styles from './Dashboard.module.css';

const byNewest = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);

export default function BoosterDashboard() {
  const { user, users } = useAuth();
  const { orders, takeOrder, setProgress, completeOrder } = useOrders();
  const { success } = useToast();
  const ready = useDelayedReady(350);

  const [tab, setTab] = useState('available');
  const [completeId, setCompleteId] = useState(null);

  const available = useMemo(() => orders.filter((o) => o.status === 'pending').sort(byNewest), [orders]);
  const active = useMemo(
    () => orders.filter((o) => o.boosterId === user.id && o.status === 'in_progress').sort(byNewest),
    [orders, user.id],
  );
  const finished = useMemo(
    () => orders.filter((o) => o.boosterId === user.id && o.status === 'done').sort(byNewest),
    [orders, user.id],
  );

  const clientName = (id) => users.find((u) => u.id === id)?.name || '—';
  const completeTarget = active.find((o) => o.id === completeId);

  const handleTake = (order) => {
    takeOrder(order.id);
    success(`Заказ №${orderNumber(order.id)} взят в работу`);
    setTab('active');
  };

  const handleComplete = () => {
    completeOrder(completeId);
    success(`Заказ №${orderNumber(completeId)} завершён`);
    setCompleteId(null);
  };

  const tabs = [
    { id: 'available', label: 'Доступные заказы', icon: Inbox, count: available.length },
    { id: 'active', label: 'Мои заказы в работе', icon: Swords, count: active.length },
    { id: 'finished', label: 'Выполненные', icon: Trophy, count: finished.length },
  ];

  const skeletons = (
    <div className={styles.grid}>
      <OrderCardSkeleton />
      <OrderCardSkeleton />
    </div>
  );

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.header}>
        <div>
          <h1>Кабинет бустера</h1>
          <p className={styles.sub}>
            <span className={styles.online}>
              <span className={styles.dot} aria-hidden="true" />
              Бустер онлайн
            </span>
            <span>{user.name}</span>
          </p>
        </div>
      </div>

      <Tabs tabs={tabs} active={tab} onChange={setTab} label="Разделы кабинета бустера" />

      {/* ---------- Доступные ---------- */}
      {tab === 'available' && (
        <div id="panel-available" role="tabpanel" aria-labelledby="tab-available" className={styles.panel}>
          {!ready ? (
            skeletons
          ) : available.length === 0 ? (
            <EmptyState
              icon={PackageOpen}
              title="Свободных заказов нет"
              text="Новые заказы клиентов появятся здесь. Загляните позже."
            />
          ) : (
            <div className={styles.grid}>
              {available.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  counterpart={{ label: 'Клиент', name: clientName(order.userId) }}
                  hideProgress
                >
                  <Button icon={Play} onClick={() => handleTake(order)}>
                    Взять в работу
                  </Button>
                </OrderCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ---------- В работе ---------- */}
      {tab === 'active' && (
        <div id="panel-active" role="tabpanel" aria-labelledby="tab-active" className={styles.panel}>
          {!ready ? (
            skeletons
          ) : active.length === 0 ? (
            <EmptyState
              icon={Swords}
              title="Нет заказов в работе"
              text="Возьмите заказ во вкладке «Доступные заказы», и он появится здесь."
              action={
                <Button variant="secondary" onClick={() => setTab('available')}>
                  К доступным заказам
                </Button>
              }
            />
          ) : (
            <div className={styles.grid}>
              {active.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  counterpart={{ label: 'Клиент', name: clientName(order.userId) }}
                >
                  <div className={styles.controls}>
                    <label className={styles.rangeLabel} htmlFor={`range-${order.id}`}>
                      Обновить прогресс: <b className="tabular">{order.progress}%</b>
                    </label>
                    <input
                      id={`range-${order.id}`}
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      className={styles.range}
                      value={order.progress}
                      style={{ '--pct': `${order.progress}%` }}
                      onChange={(e) => setProgress(order.id, Number(e.target.value))}
                    />
                    <Button icon={CheckCheck} className={styles.finish} onClick={() => setCompleteId(order.id)}>
                      Завершить заказ
                    </Button>
                  </div>
                </OrderCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ---------- Выполненные ---------- */}
      {tab === 'finished' && (
        <div id="panel-finished" role="tabpanel" aria-labelledby="tab-finished" className={styles.panel}>
          {!ready ? (
            skeletons
          ) : finished.length === 0 ? (
            <EmptyState
              icon={Trophy}
              title="Выполненных заказов пока нет"
              text="Завершённые вами заказы будут собраны здесь."
            />
          ) : (
            <div className={styles.grid}>
              {finished.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  counterpart={{ label: 'Клиент', name: clientName(order.userId) }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(completeTarget)}
        title="Завершить заказ?"
        text={
          completeTarget
            ? `Заказ №${orderNumber(completeTarget.id)} будет отмечен выполненным со 100% прогресса, и клиент сможет оставить отзыв.`
            : ''
        }
        confirmLabel="Завершить"
        cancelLabel="Ещё не закончил"
        tone="primary"
        onConfirm={handleComplete}
        onClose={() => setCompleteId(null)}
      />
    </div>
  );
}
