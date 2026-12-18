import { useMemo, useState } from 'react';
import { ClipboardList, Search } from 'lucide-react';
import EmptyState from '../../components/EmptyState';
import Field from '../../components/Field';
import ProgressBar from '../../components/ProgressBar';
import { useAuth } from '../../hooks/useAuth';
import { useOrders } from '../../hooks/useOrders';
import { useToast } from '../../hooks/useToast';
import { GAMES } from '../../data/games';
import { STATUS_LABELS } from '../../data/constants';
import { formatCurrency, formatDate, orderNumber } from '../../utils/format';
import styles from './Admin.module.css';

export default function OrdersTab() {
  const { users } = useAuth();
  const { orders, setStatus, assignBooster } = useOrders();
  const { success, warning } = useToast();

  const [statusFilter, setStatusFilter] = useState('all');
  const [gameFilter, setGameFilter] = useState('all');
  const [query, setQuery] = useState('');

  const nameOf = (id) => users.find((u) => u.id === id)?.name || '';
  const boosters = useMemo(() => users.filter((u) => u.role === 'booster' && !u.blocked), [users]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace('#', '');
    return orders
      .filter((o) => statusFilter === 'all' || o.status === statusFilter)
      .filter((o) => gameFilter === 'all' || o.gameId === gameFilter)
      .filter((o) => {
        if (!q) return true;
        const haystack = [
          orderNumber(o.id),
          o.gameName,
          o.currentRank,
          o.targetRank,
          nameOf(o.userId),
          nameOf(o.boosterId),
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders, users, statusFilter, gameFilter, query]);

  const handleStatus = (order, status) => {
    setStatus(order.id, status);
    success(`Заказ №${orderNumber(order.id)}: ${STATUS_LABELS[status].toLowerCase()}`);
    if (status === 'in_progress' && !order.boosterId) {
      warning('Заказ в работе без бустера. Назначьте исполнителя.');
    }
  };

  const handleBooster = (order, boosterId) => {
    assignBooster(order.id, boosterId || null);
    success(
      boosterId
        ? `Заказ №${orderNumber(order.id)}: бустер ${nameOf(boosterId)}`
        : `Заказ №${orderNumber(order.id)}: бустер снят`,
    );
  };

  return (
    <div className={styles.panel}>
      <div className={styles.toolbar}>
        <Field
          id="orders-search"
          label="Поиск"
          icon={Search}
          placeholder="№, игра, ранг, клиент, бустер"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Field
          id="orders-status"
          as="select"
          label="Статус"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">Все статусы</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Field>
        <Field
          id="orders-game"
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
      <p className={styles.found} aria-live="polite">
        Найдено: <b className="tabular">{filtered.length}</b> из <span className="tabular">{orders.length}</span>
      </p>

      {filtered.length === 0 ? (
        <EmptyState icon={ClipboardList} title="Заказов не найдено" text="Измените фильтры или поисковый запрос." />
      ) : (
        <div className={styles.tableWrap}>
          <table className={`${styles.table} ${styles.wide}`}>
            <thead>
              <tr>
                <th scope="col">№</th>
                <th scope="col">Клиент</th>
                <th scope="col">Заказ</th>
                <th scope="col">Цена</th>
                <th scope="col">Статус</th>
                <th scope="col">Бустер</th>
                <th scope="col">Прогресс</th>
                <th scope="col">Создан</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o.id}>
                  <td className={`${styles.num} tabular`}>#{orderNumber(o.id)}</td>
                  <td className={styles.nowrap}>{nameOf(o.userId) || '—'}</td>
                  <td>
                    <div className={styles.personText}>
                      <span className={styles.name}>{o.gameName}</span>
                      <span className={styles.sub}>
                        {o.currentRank} → {o.targetRank} · {o.server}
                      </span>
                    </div>
                  </td>
                  <td className={`${styles.price} tabular`}>{formatCurrency(o.price)}</td>
                  <td>
                    <select
                      className={styles.mini}
                      value={o.status}
                      aria-label={`Статус заказа ${orderNumber(o.id)}`}
                      onChange={(e) => handleStatus(o, e.target.value)}
                    >
                      {Object.entries(STATUS_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <select
                      className={styles.mini}
                      value={o.boosterId || ''}
                      aria-label={`Бустер заказа ${orderNumber(o.id)}`}
                      onChange={(e) => handleBooster(o, e.target.value)}
                    >
                      <option value="">Не назначен</option>
                      {boosters.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                      {o.boosterId && !boosters.some((b) => b.id === o.boosterId) && (
                        <option value={o.boosterId}>{nameOf(o.boosterId) || 'Бустер удалён'}</option>
                      )}
                    </select>
                  </td>
                  <td className={styles.progress}>
                    <ProgressBar value={o.progress} size="sm" />
                  </td>
                  <td className={`${styles.nowrap} ${styles.muted} tabular`}>{formatDate(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
