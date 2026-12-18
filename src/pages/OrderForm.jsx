import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Clock, Globe, MessageSquare, Receipt, Tag } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import Field from '../components/Field';
import Toggle from '../components/Toggle';
import { GAMES, getGameById } from '../data/games';
import { DEADLINES, OPTIONS } from '../data/options';
import { SERVERS } from '../data/constants';
import { useOrders } from '../hooks/useOrders';
import { useToast } from '../hooks/useToast';
import { calcPrice, checkPromo } from '../utils/pricing';
import { getPromos } from '../utils/promos';
import { validateRanks } from '../utils/validation';
import { formatCurrency, formatEta, orderNumber, plural } from '../utils/format';
import { wait } from '../utils/delay';
import styles from './OrderForm.module.css';

const COMMENT_LIMIT = 300;

const rankLabel = (r) => `${r.name}${r.en ? ` (${r.en})` : ''}${r.range ? ` — ${r.range}` : ''}`;

export default function OrderForm() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { createOrder } = useOrders();
  const { success, error, warning } = useToast();
  const promos = useMemo(() => getPromos(), []);

  const [gameId, setGameId] = useState(() => (getGameById(params.get('game')) || GAMES[0]).id);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [targetIdx, setTargetIdx] = useState(1);
  const [server, setServer] = useState(SERVERS[0]);
  const [deadline, setDeadline] = useState('flex');
  const [options, setOptions] = useState([]);
  const [promoInput, setPromoInput] = useState(() => (params.get('promo') || '').trim().toUpperCase());
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const game = getGameById(gameId);

  // Промокод из ссылки (?promo=CODE): сообщаем, применился ли он
  const announced = useRef(false);
  useEffect(() => {
    if (announced.current || !promoInput) return;
    announced.current = true;
    const check = checkPromo(promoInput, promos);
    if (check.valid) success(`Промокод ${check.promo.code} применён: скидка ${check.promo.discount}%`);
    else warning(check.error);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Пока открыт калькулятор, тосты поднимаются над нижней панелью (мобильные)
  useEffect(() => {
    document.body.classList.add('has-bottom-bar');
    return () => document.body.classList.remove('has-bottom-bar');
  }, []);

  const price = useMemo(
    () => calcPrice({ game, currentIdx, targetIdx, options, promoCode: promoInput, promos }),
    [game, currentIdx, targetIdx, options, promoInput, promos],
  );

  const rankError = validateRanks(currentIdx, targetIdx);
  const promoTyped = promoInput.trim().length > 0;
  const needExpress = (deadline === '24h' || deadline === '3d') && !options.includes('express');

  const changeGame = (id) => {
    setGameId(id);
    setCurrentIdx(0);
    setTargetIdx(1);
  };

  const toggleOption = (id, on) =>
    setOptions((list) => (on ? [...list, id] : list.filter((x) => x !== id)));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    if (rankError) {
      error(rankError);
      return;
    }
    if (promoTyped && !price.promo) {
      error(price.promoError || 'Промокод недействителен');
      return;
    }

    setLoading(true);
    await wait(500);
    const order = createOrder({
      gameId: game.id,
      gameName: game.name,
      currentRank: game.ranks[currentIdx].name,
      targetRank: game.ranks[targetIdx].name,
      server,
      deadline,
      options,
      promo: price.promo ? price.promo.code : null,
      comment: comment.trim(),
      price: price.total,
      etaMin: price.etaMin,
      etaMax: price.etaMax,
    });
    setLoading(false);
    if (!order) {
      error('Не удалось оформить заказ. Войдите в аккаунт заново.');
      return;
    }
    success(`Заказ №${orderNumber(order.id)} оформлен. Ждём бустера!`);
    navigate('/dashboard');
  };

  const stepsText = price.valid
    ? `${price.steps} ${plural(price.steps, ['шаг', 'шага', 'шагов'])}`
    : '—';

  return (
    <form className={`container ${styles.page}`} onSubmit={handleSubmit} noValidate>
      <div className={styles.head}>
        <h1>Оформление заказа</h1>
        <p>Выберите игру и ранги. Цена пересчитывается сразу при любом изменении.</p>
      </div>

      <div className={styles.layout}>
        <div className={styles.main}>
          {/* 1. Игра */}
          <Card padding="md" as="section" className={styles.block}>
            <h2 className={styles.legend}>
              <span className={styles.step}>1</span> Игра
            </h2>
            <div className={styles.games} role="radiogroup" aria-label="Игра">
              {GAMES.map((g) => {
                const active = g.id === gameId;
                return (
                  <button
                    key={g.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`${styles.game} ${active ? styles.gameActive : ''}`}
                    onClick={() => changeGame(g.id)}
                  >
                    <span className={styles.gameCode}>{g.code}</span>
                    <span className={styles.gameName}>{g.short}</span>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* 2. Ранги */}
          <Card padding="md" as="section" className={styles.block}>
            <h2 className={styles.legend}>
              <span className={styles.step}>2</span> Ранги
            </h2>
            <div className={styles.twoCols}>
              <Field
                id="current-rank"
                as="select"
                label="Текущий ранг"
                value={currentIdx}
                onChange={(e) => setCurrentIdx(Number(e.target.value))}
              >
                {game.ranks.map((r, i) => (
                  <option key={r.name} value={i}>
                    {rankLabel(r)}
                  </option>
                ))}
              </Field>
              <Field
                id="target-rank"
                as="select"
                label="Желаемый ранг"
                value={targetIdx}
                onChange={(e) => setTargetIdx(Number(e.target.value))}
                error={rankError || undefined}
              >
                {game.ranks.map((r, i) => (
                  <option key={r.name} value={i}>
                    {rankLabel(r)}
                  </option>
                ))}
              </Field>
            </div>
          </Card>

          {/* 3. Сервер и срок */}
          <Card padding="md" as="section" className={styles.block}>
            <h2 className={styles.legend}>
              <span className={styles.step}>3</span> Сервер и срок
            </h2>
            <div className={styles.field}>
              <span className={styles.fieldLabel} id="server-label">
                Сервер
              </span>
              <div className={styles.servers} role="radiogroup" aria-labelledby="server-label">
                {SERVERS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    role="radio"
                    aria-checked={server === s}
                    className={`${styles.server} ${server === s ? styles.serverActive : ''}`}
                    onClick={() => setServer(s)}
                  >
                    <Globe size={15} aria-hidden="true" />
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <Field
              id="deadline"
              as="select"
              label="Желаемый срок"
              icon={Clock}
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              hint={needExpress ? 'Для сжатых сроков советуем включить «Экспресс»: заказ берут в работу первым.' : undefined}
            >
              {DEADLINES.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </Field>
          </Card>

          {/* 4. Опции */}
          <Card padding="md" as="section" className={styles.block}>
            <h2 className={styles.legend}>
              <span className={styles.step}>4</span> Дополнительные опции
            </h2>
            <div className={styles.options}>
              {OPTIONS.map((o) => {
                const line = price.optionLines.find((l) => l.id === o.id);
                return (
                  <Toggle
                    key={o.id}
                    label={o.label}
                    hint={o.hint}
                    checked={options.includes(o.id)}
                    onChange={(on) => toggleOption(o.id, on)}
                    aside={line ? `+${formatCurrency(line.amount)}` : `+${Math.round(o.percent * 100)}%`}
                  />
                );
              })}
            </div>
          </Card>

          {/* 5. Промокод и комментарий */}
          <Card padding="md" as="section" className={styles.block}>
            <h2 className={styles.legend}>
              <span className={styles.step}>5</span> Промокод и комментарий
            </h2>
            <Field
              id="promo"
              label="Промокод"
              icon={Tag}
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
              placeholder="Например, START20"
              autoComplete="off"
              maxLength={20}
              error={promoTyped && !price.promo ? price.promoError || undefined : undefined}
              hint={
                price.promo
                  ? `Применён «${price.promo.title}»: скидка ${price.promo.discount}%`
                  : 'Есть код? Введите его: скидка учтётся в чеке.'
              }
            />
            <Field
              id="comment"
              as="textarea"
              label="Комментарий бустеру"
              icon={MessageSquare}
              value={comment}
              onChange={(e) => setComment(e.target.value.slice(0, COMMENT_LIMIT))}
              placeholder="Удобное время игры, любимые карты или герои, особые пожелания"
              rows={3}
              hint={`${comment.length}/${COMMENT_LIMIT}`}
            />
          </Card>
        </div>

        {/* Чек */}
        <aside className={styles.aside} aria-label="Чек заказа">
          <Card padding="md" className={styles.receipt}>
            <h2 className={styles.receiptTitle}>
              <Receipt size={20} aria-hidden="true" /> Ваш заказ
            </h2>
            <div className={styles.rcGame}>{game.name}</div>
            <div className={styles.rcRanks}>
              {price.valid ? (
                <>
                  <span>{game.ranks[currentIdx].name}</span>
                  <span className={styles.rcArrow} aria-hidden="true" />
                  <span className="accent">{game.ranks[targetIdx].name}</span>
                </>
              ) : (
                <span className={styles.rcMuted}>Выберите ранги</span>
              )}
            </div>

            <dl className={styles.lines}>
              <div>
                <dt>Базовая цена, {stepsText}</dt>
                <dd className="tabular">{formatCurrency(price.base)}</dd>
              </div>
              {price.optionLines.map((l) => (
                <div key={l.id}>
                  <dt>
                    {l.label} <span className={styles.pct}>+{Math.round(l.percent * 100)}%</span>
                  </dt>
                  <dd className="tabular">+{formatCurrency(l.amount)}</dd>
                </div>
              ))}
              {price.promo && (
                <div className={styles.discount}>
                  <dt>
                    Промокод {price.promo.code} <span className={styles.pct}>−{price.promo.discount}%</span>
                  </dt>
                  <dd className="tabular">−{formatCurrency(price.discount)}</dd>
                </div>
              )}
            </dl>

            <div className={styles.total}>
              <span>Итого</span>
              <strong className="tabular" aria-live="polite">
                {formatCurrency(price.total)}
              </strong>
            </div>

            <ul className={styles.facts}>
              <li>
                <span>Срок выполнения</span>
                <b className="tabular">{price.valid ? `≈ ${formatEta(price.etaMin, price.etaMax)}` : '—'}</b>
              </li>
              <li>
                <span>Сервер</span>
                <b>{server}</b>
              </li>
            </ul>

            <Button type="submit" size="lg" fullWidth loading={loading}>
              Оформить заказ
            </Button>
            <p className={styles.note}>Демо-версия: оплата не списывается.</p>
          </Card>
        </aside>
      </div>

      {/* Нижняя панель на мобильных */}
      <div className={styles.bar}>
        <div className={styles.barPrice}>
          <span>Итого</span>
          <strong className="tabular">{formatCurrency(price.total)}</strong>
        </div>
        <Button type="submit" loading={loading}>
          Оформить заказ
        </Button>
      </div>
    </form>
  );
}
