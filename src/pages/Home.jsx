import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BadgeCheck,
  Calculator,
  Check,
  ClipboardList,
  Clock,
  Gamepad2,
  Percent,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import ProgressBar from '../components/ProgressBar';
import ReviewCard from '../components/ReviewCard';
import { GAMES } from '../data/games';
import { calcPrice } from '../utils/pricing';
import { getReviews } from '../utils/reviews';
import { formatCurrency } from '../utils/format';
import styles from './Home.module.css';

const STEPS = [
  {
    icon: Gamepad2,
    title: 'Выберите игру и ранги',
    text: 'Укажите текущий и желаемый ранг, сервер и дополнительные опции. Цена считается сразу.',
  },
  {
    icon: ClipboardList,
    title: 'Оформите заказ',
    text: 'Примените промокод и подтвердите заказ. В демо-версии оплата не списывается.',
  },
  {
    icon: UserCheck,
    title: 'Бустер берёт заказ',
    text: 'Бустер принимает заказ и играет на вашем аккаунте через VPN вашего региона.',
  },
  {
    icon: Activity,
    title: 'Следите за прогрессом',
    text: 'Процент выполнения и этапы обновляются в личном кабинете в реальном времени.',
  },
];

const ADVANTAGES = [
  {
    icon: ShieldCheck,
    title: 'VPN-защита аккаунта',
    text: 'Бустер заходит с IP вашего региона, поэтому в истории входов нет подозрительных адресов.',
  },
  {
    icon: BadgeCheck,
    title: 'Гарантия результата',
    text: 'Мы доводим заказ до желаемого ранга. Если цель не достигнута, продолжаем бесплатно.',
  },
  {
    icon: Clock,
    title: 'Поддержка 24/7',
    text: 'Поддержка и бустеры работают круглосуточно, заказ не простаивает ночью и в выходные.',
  },
];

export default function Home() {
  const [selectedId, setSelectedId] = useState(GAMES[0].id);
  const selected = GAMES.find((g) => g.id === selectedId);

  const reviews = useMemo(() => getReviews(), []);
  const latest = reviews.slice(0, 3);
  const average = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1).replace('.', ',')
    : '—';

  // Стоимость всего пути от первого до последнего ранга
  const fullPath = calcPrice({
    game: selected,
    currentIdx: 0,
    targetIdx: selected.ranks.length - 1,
  }).total;

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className={`container ${styles.hero}`}>
        <div className={styles.heroText}>
          <h1 className={styles.heroTitle}>
            Буст рейтинга <span className="gradient-text">без риска для аккаунта</span>
          </h1>
          <p className={styles.heroLead}>
            Профессиональные бустеры, VPN-защита, гарантия результата и прогресс заказа в реальном
            времени. CS2, Dota 2, Deadlock, Valorant, League of Legends и Apex Legends.
          </p>
          <div className={styles.heroActions}>
            <Button to="/order" size="lg" icon={Calculator}>
              Заказать буст
            </Button>
            <Button to="/promo" size="lg" variant="secondary" icon={Percent}>
              Смотреть акции
            </Button>
          </div>
          <dl className={styles.stats}>
            <div>
              <dt>Средняя оценка</dt>
              <dd className="tabular">{average} / 5</dd>
            </div>
            <div>
              <dt>Игр в каталоге</dt>
              <dd className="tabular">{GAMES.length}</dd>
            </div>
            <div>
              <dt>Поддержка</dt>
              <dd className="tabular">24/7</dd>
            </div>
          </dl>
        </div>

        {/* Пример заказа в личном кабинете */}
        <Card padding="md" className={styles.live} aria-label="Пример заказа в личном кабинете">
          <div className={styles.liveHead}>
            <span className={styles.liveTag}>Так выглядит ваш заказ</span>
            <span className={styles.online}>
              <span className={styles.dot} aria-hidden="true" />
              Бустер онлайн
            </span>
          </div>
          <div className={styles.liveGame}>Valorant · сервер EU</div>
          <div className={styles.liveRanks}>
            <span>Алмаз</span>
            <span className={styles.liveArrow} aria-hidden="true" />
            <span className="accent">Бессмертный</span>
          </div>
          <ProgressBar value={72} label="Выполнено" size="lg" />
          <div className={styles.liveFoot}>
            <div>
              <span className={styles.liveLabel}>Осталось примерно</span>
              <span className={`${styles.liveValue} tabular`}>3 ч</span>
            </div>
            <div>
              <span className={styles.liveLabel}>Бустер</span>
              <span className={styles.liveValue}>ProBooster_Pro</span>
            </div>
          </div>
        </Card>
      </section>

      {/* ---------- Выбор игры ---------- */}
      <section className={`container ${styles.section}`} aria-labelledby="games-title">
        <div className={styles.head}>
          <h2 id="games-title">Выберите игру</h2>
          <p>Нажмите на игру, чтобы увидеть шкалу рангов и перейти в калькулятор.</p>
        </div>

        <div className={styles.games} role="group" aria-label="Игры">
          {GAMES.map((game) => {
            const active = game.id === selectedId;
            return (
              <button
                key={game.id}
                type="button"
                className={`${styles.game} ${active ? styles.gameActive : ''}`}
                aria-pressed={active}
                onClick={() => setSelectedId(game.id)}
              >
                <span className={styles.gameCode}>{game.code}</span>
                <span className={styles.gameName}>{game.short}</span>
                <span className={`${styles.gamePrice} tabular`}>
                  от {formatCurrency(game.pricePerStep)} / ранг
                </span>
                {active && <Check className={styles.gameCheck} size={16} aria-hidden="true" />}
              </button>
            );
          })}
        </div>

        <Card padding="md" className={styles.detail} aria-live="polite">
          <div className={styles.detailMain}>
            <h3>{selected.name}</h3>
            <ul className={styles.ladder} aria-label={`Ранги ${selected.name}`}>
              {selected.ranks.map((rank, i) => (
                <li
                  key={rank.name}
                  className={`${styles.rank} ${
                    i === 0 || i === selected.ranks.length - 1 ? styles.rankEdge : ''
                  }`}
                  title={rank.en || rank.range || rank.name}
                >
                  {rank.name}
                </li>
              ))}
            </ul>
          </div>
          <div className={styles.detailSide}>
            <span className={styles.liveLabel}>Весь путь от низшего до высшего ранга</span>
            <span className={`${styles.detailPrice} tabular`}>{formatCurrency(fullPath)}</span>
            <Button to={`/order?game=${selected.id}`} icon={Calculator} fullWidth>
              Рассчитать для {selected.short}
            </Button>
          </div>
        </Card>
      </section>

      {/* ---------- Как это работает ---------- */}
      <section className={`container ${styles.section}`} aria-labelledby="steps-title">
        <div className={styles.head}>
          <h2 id="steps-title">Как это работает</h2>
          <p>Четыре шага от заказа до нового ранга.</p>
        </div>
        <ol className={styles.steps}>
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title}>
              <Card hover padding="md" className={styles.step}>
                <div className={styles.stepTop}>
                  <span className={`${styles.stepNum} tabular`}>{i + 1}</span>
                  <Icon size={22} aria-hidden="true" className={styles.stepIcon} />
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </Card>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- Преимущества ---------- */}
      <section className={`container ${styles.section}`} aria-labelledby="adv-title">
        <div className={styles.head}>
          <h2 id="adv-title">Почему выбирают Best Boost</h2>
        </div>
        <div className={styles.advantages}>
          {ADVANTAGES.map(({ icon: Icon, title, text }) => (
            <Card key={title} hover padding="md" className={styles.adv}>
              <span className={styles.advIcon}>
                <Icon size={24} aria-hidden="true" />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* ---------- Отзывы ---------- */}
      <section className={`container ${styles.section}`} aria-labelledby="rev-title">
        <div className={`${styles.head} ${styles.headRow}`}>
          <div>
            <h2 id="rev-title">Что говорят клиенты</h2>
            <p>Последние отзывы о выполненных заказах.</p>
          </div>
          <Link to="/reviews" className={styles.link}>
            Все отзывы
          </Link>
        </div>
        <div className={styles.reviews}>
          {latest.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className={`container ${styles.section}`}>
        <div className={styles.cta}>
          <div>
            <h2>Готовы к новому рангу?</h2>
            <p>
              С промокодом <strong className="tabular">START20</strong> первый заказ дешевле на 20%.
            </p>
          </div>
          <Button to="/order" size="lg" icon={Calculator}>
            Заказать буст
          </Button>
        </div>
      </section>
    </>
  );
}
