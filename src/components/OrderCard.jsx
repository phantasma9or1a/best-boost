import Card from './Card';
import ProgressBar from './ProgressBar';
import { StatusBadge } from './Badge';
import { getGameById } from '../data/games';
import { getDeadlineLabel, getOptionById } from '../data/options';
import { formatCurrency, formatDate, formatEta, orderNumber } from '../utils/format';
import styles from './OrderCard.module.css';

/**
 * Карточка заказа для кабинета клиента и бустера.
 * counterpart: { label: 'Бустер', name: 'ProBooster_Pro' } — вторая сторона заказа.
 * children — блок действий внизу карточки.
 */
export default function OrderCard({ order, counterpart, hideProgress = false, children }) {
  const game = getGameById(order.gameId);
  const deadline = getDeadlineLabel(order.deadline);
  const options = (order.options || []).map((id) => getOptionById(id)).filter(Boolean);

  return (
    <Card as="article" padding="md" className={styles.card} aria-label={`Заказ №${orderNumber(order.id)}`}>
      <header className={styles.head}>
        <span className={styles.code}>{game?.code || '?'}</span>
        <div className={styles.title}>
          <h3>{order.gameName}</h3>
          <span className={`${styles.num} tabular`}>Заказ №{orderNumber(order.id)}</span>
        </div>
        <StatusBadge status={order.status} />
      </header>

      <div className={styles.ranks}>
        <span>{order.currentRank}</span>
        <span className={styles.arrow} aria-hidden="true" />
        <span className="accent">{order.targetRank}</span>
      </div>

      <dl className={styles.meta}>
        <div>
          <dt>Стоимость</dt>
          <dd className={`${styles.price} tabular`}>{formatCurrency(order.price)}</dd>
        </div>
        <div>
          <dt>Сервер</dt>
          <dd>{order.server}</dd>
        </div>
        <div>
          <dt>Срок</dt>
          <dd className="tabular">{formatEta(order.etaMin, order.etaMax)}</dd>
        </div>
        <div>
          <dt>Создан</dt>
          <dd className="tabular">{formatDate(order.createdAt)}</dd>
        </div>
        {counterpart && (
          <div>
            <dt>{counterpart.label}</dt>
            <dd className={styles.person}>{counterpart.name}</dd>
          </div>
        )}
        {deadline && (
          <div>
            <dt>Желаемый срок</dt>
            <dd>{deadline}</dd>
          </div>
        )}
      </dl>

      {(options.length > 0 || order.promo) && (
        <ul className={styles.chips} aria-label="Опции заказа">
          {options.map((o) => (
            <li key={o.id} className={styles.chip}>
              {o.short}
            </li>
          ))}
          {order.promo && <li className={`${styles.chip} ${styles.promo}`}>Промокод {order.promo}</li>}
        </ul>
      )}

      {order.comment && <p className={styles.comment}>«{order.comment}»</p>}

      {!hideProgress && <ProgressBar value={order.progress} label="Прогресс выполнения" />}

      {children && <footer className={styles.actions}>{children}</footer>}
    </Card>
  );
}
