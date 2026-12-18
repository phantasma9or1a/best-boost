import { useCallback } from 'react';
import usePersistentReducer from './usePersistentReducer';
import { initialPromos } from '../data/promos';
import { KEYS } from '../utils/storage';
import { uid } from '../utils/id';
import { todayISO } from '../utils/format';

function promosReducer(state, action) {
  switch (action.type) {
    case 'ADD':
      return [action.promo, ...state];
    case 'REMOVE':
      return state.filter((p) => p.id !== action.id);
    default:
      return state;
  }
}

/** Акции и промокоды с сохранением в localStorage (их читает и калькулятор заказа). */
export default function usePromos() {
  const [promos, dispatch] = usePersistentReducer(
    KEYS.promos,
    promosReducer,
    () => initialPromos,
    Array.isArray,
  );

  const addPromo = useCallback(
    ({ code, discount, title, description, validUntil }) => {
      const normalized = code.trim().toUpperCase();
      if (promos.some((p) => p.code.toUpperCase() === normalized)) {
        return { ok: false, error: 'Такой промокод уже есть' };
      }
      const percent = Number(discount);
      const promo = {
        id: uid('promo'),
        code: normalized,
        discount: percent,
        title: title.trim(),
        description: description.trim() || `Скидка ${percent}% на любой заказ.`,
        validFrom: todayISO(),
        validUntil,
      };
      dispatch({ type: 'ADD', promo });
      return { ok: true, promo };
    },
    [promos, dispatch],
  );

  const removePromo = useCallback((id) => dispatch({ type: 'REMOVE', id }), [dispatch]);

  return { promos, addPromo, removePromo };
}
