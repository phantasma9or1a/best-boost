import { OPTIONS } from '../data/options';
import { initialPromos } from '../data/promos';

/**
 * Множитель сложности шага: от 1.0 (первый шаг) до 1.6 (последний шаг).
 * stepIndex — номер шага (переход с ранга i на i+1).
 */
export function getStepMultiplier(game, stepIndex) {
  const steps = game.ranks.length - 1;
  if (steps <= 1) return 1;
  return 1 + 0.6 * (stepIndex / (steps - 1));
}

/** Базовая цена: сумма (цена_за_шаг × множитель) по всем шагам между рангами. */
export function calcBase(game, currentIdx, targetIdx) {
  let total = 0;
  for (let i = currentIdx; i < targetIdx; i += 1) {
    total += game.pricePerStep * getStepMultiplier(game, i);
  }
  return Math.round(total);
}

const endOfDay = (dateStr) => new Date(`${dateStr}T23:59:59`);

/** Проверка промокода. Возвращает { valid, promo, error }. */
export function checkPromo(code, promos = initialPromos, now = new Date()) {
  const normalized = String(code || '').trim().toUpperCase();
  if (!normalized) return { valid: false, promo: null, error: '' };
  const promo = promos.find((p) => p.code.toUpperCase() === normalized);
  if (!promo) return { valid: false, promo: null, error: 'Такого промокода нет' };
  if (promo.validFrom && now < new Date(`${promo.validFrom}T00:00:00`)) {
    return { valid: false, promo: null, error: 'Промокод ещё не действует' };
  }
  if (promo.validUntil && now > endOfDay(promo.validUntil)) {
    return { valid: false, promo: null, error: 'Срок действия промокода истёк' };
  }
  return { valid: true, promo, error: '' };
}

const EMPTY = {
  valid: false,
  steps: 0,
  base: 0,
  optionLines: [],
  optionsTotal: 0,
  subtotal: 0,
  promo: null,
  promoError: '',
  discount: 0,
  total: 0,
  etaMin: 0,
  etaMax: 0,
};

/**
 * Полный расчёт заказа.
 * { game, currentIdx, targetIdx, options: ['duo', ...], promoCode, promos?, now? }
 *
 * итог = (база + база × сумма_надбавок_опций) − скидка_промокода
 * срок = 4–6 часов на шаг, −30% при «Экспресс»
 */
export function calcPrice({
  game,
  currentIdx,
  targetIdx,
  options = [],
  promoCode = '',
  promos = initialPromos,
  now = new Date(),
}) {
  if (!game || currentIdx < 0 || targetIdx <= currentIdx) {
    const promoCheck = checkPromo(promoCode, promos, now);
    return { ...EMPTY, promoError: promoCheck.error };
  }

  const steps = targetIdx - currentIdx;
  const base = calcBase(game, currentIdx, targetIdx);

  const optionLines = OPTIONS.filter((o) => options.includes(o.id)).map((o) => ({
    id: o.id,
    label: o.short,
    percent: o.percent,
    amount: Math.round(base * o.percent),
  }));
  const optionsTotal = optionLines.reduce((sum, line) => sum + line.amount, 0);
  const subtotal = base + optionsTotal;

  const promoCheck = checkPromo(promoCode, promos, now);
  const discount = promoCheck.valid ? Math.round((subtotal * promoCheck.promo.discount) / 100) : 0;
  const total = Math.max(subtotal - discount, 0);

  const factor = options.includes('express') ? 0.7 : 1;
  const etaMin = Math.max(1, Math.round(steps * 4 * factor));
  const etaMax = Math.max(etaMin, Math.round(steps * 6 * factor));

  return {
    valid: true,
    steps,
    base,
    optionLines,
    optionsTotal,
    subtotal,
    promo: promoCheck.valid ? promoCheck.promo : null,
    promoError: promoCheck.error,
    discount,
    total,
    etaMin,
    etaMax,
  };
}
