import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, Check, Copy, Percent, Tag } from 'lucide-react';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { checkPromo } from '../utils/pricing';
import { getPromos } from '../utils/promos';
import { copyText } from '../utils/clipboard';
import { daysLeft, formatDay, plural } from '../utils/format';
import styles from './Promo.module.css';

export default function Promo() {
  const { user } = useAuth();
  const { success, error } = useToast();
  const promos = useMemo(() => getPromos(), []);
  const now = useMemo(() => new Date(), []);
  const [copiedId, setCopiedId] = useState(null);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Действующие акции вверху, затем по размеру скидки
  const items = useMemo(
    () =>
      promos
        .map((promo) => ({ promo, check: checkPromo(promo.code, promos, now) }))
        .sort(
          (a, b) => Number(b.check.valid) - Number(a.check.valid) || b.promo.discount - a.promo.discount,
        ),
    [promos, now],
  );

  const handleCopy = async (promo) => {
    const ok = await copyText(promo.code);
    if (!ok) {
      error('Не удалось скопировать. Выделите код и скопируйте вручную.');
      return;
    }
    success(`Промокод ${promo.code} скопирован`);
    setCopiedId(promo.id);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopiedId(null), 2000);
  };

  const clientOnly = user && user.role !== 'client';

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.head}>
        <h1>
          Акции и <span className="accent">промокоды</span>
        </h1>
        <p>
          Скопируйте код или нажмите «Заказать по акции»: промокод подставится в калькулятор сам.
          Промокоды не суммируются, действует один на заказ.
        </p>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Percent}
          title="Сейчас нет активных акций"
          text="Загляните позже: новые промокоды появляются каждую неделю."
        />
      ) : (
        <div className={styles.grid}>
          {items.map(({ promo, check }) => {
            const active = check.valid;
            const left = daysLeft(promo.validUntil, now);
            const copied = copiedId === promo.id;
            return (
              <Card
                key={promo.id}
                as="article"
                hover={active}
                padding="md"
                className={`${styles.card} ${active ? '' : styles.inactive}`}
              >
                <div className={styles.top}>
                  <span className={`${styles.discount} tabular`}>−{promo.discount}%</span>
                  {active ? (
                    left <= 14 ? (
                      <Badge tone="warning" icon={Calendar}>
                        Осталось {left} {plural(left, ['день', 'дня', 'дней'])}
                      </Badge>
                    ) : (
                      <Badge tone="teal">Действует</Badge>
                    )
                  ) : (
                    <Badge tone="danger">{check.error}</Badge>
                  )}
                </div>

                <h2 className={styles.title}>{promo.title}</h2>
                <p className={styles.text}>{promo.description}</p>

                <div className={styles.codeRow}>
                  <Tag size={16} aria-hidden="true" className={styles.codeIcon} />
                  <code className={styles.code}>{promo.code}</code>
                  <button
                    type="button"
                    className={`${styles.copy} ${copied ? styles.copied : ''}`}
                    onClick={() => handleCopy(promo)}
                    aria-label={`Скопировать промокод ${promo.code}`}
                  >
                    {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                    {copied ? 'Скопировано' : 'Копировать'}
                  </button>
                </div>

                <p className={`${styles.until} tabular`}>
                  Действует с {formatDay(promo.validFrom)} по {formatDay(promo.validUntil)}
                </p>

                {active && !clientOnly ? (
                  <Button to={`/order?promo=${encodeURIComponent(promo.code)}`} fullWidth>
                    Заказать по акции
                  </Button>
                ) : (
                  <Button fullWidth disabled>
                    {clientOnly ? 'Заказы оформляют клиенты' : 'Акция недоступна'}
                  </Button>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
