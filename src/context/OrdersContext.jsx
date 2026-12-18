import { createContext, useCallback, useMemo } from 'react';
import usePersistentReducer from '../hooks/usePersistentReducer';
import { useAuth } from '../hooks/useAuth';
import { initialOrders } from '../data/orders';
import { ORDER_STATUS } from '../data/constants';
import { KEYS } from '../utils/storage';
import { uid } from '../utils/id';

export const OrdersContext = createContext(null);

const getInitialOrders = () => initialOrders;
const isValidOrders = (s) => Array.isArray(s);
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

const patchOrder = (orders, id, fn) => orders.map((o) => (o.id === id ? fn(o) : o));

export function ordersReducer(orders, action) {
  const { at } = action;
  switch (action.type) {
    case 'CREATE':
      return [action.order, ...orders];

    case 'CANCEL': // отменить можно только ожидающий заказ
      return patchOrder(orders, action.id, (o) =>
        o.status === ORDER_STATUS.PENDING
          ? { ...o, status: ORDER_STATUS.CANCELED, updatedAt: at }
          : o,
      );

    case 'TAKE': // бустер берёт заказ в работу
      return patchOrder(orders, action.id, (o) =>
        o.status === ORDER_STATUS.PENDING
          ? {
              ...o,
              status: ORDER_STATUS.IN_PROGRESS,
              boosterId: action.boosterId,
              progress: 0,
              updatedAt: at,
            }
          : o,
      );

    case 'SET_PROGRESS':
      return patchOrder(orders, action.id, (o) =>
        o.status === ORDER_STATUS.IN_PROGRESS
          ? { ...o, progress: clamp(Math.round(action.progress), 0, 100), updatedAt: at }
          : o,
      );

    case 'COMPLETE':
      return patchOrder(orders, action.id, (o) =>
        o.status === ORDER_STATUS.IN_PROGRESS
          ? { ...o, status: ORDER_STATUS.DONE, progress: 100, updatedAt: at }
          : o,
      );

    case 'ADMIN_SET_STATUS':
      return patchOrder(orders, action.id, (o) => {
        const next = { ...o, status: action.status, updatedAt: at };
        if (action.status === ORDER_STATUS.DONE) next.progress = 100;
        if (action.status === ORDER_STATUS.PENDING) {
          next.progress = 0;
          next.boosterId = null;
        }
        return next;
      });

    case 'ASSIGN_BOOSTER':
      return patchOrder(orders, action.id, (o) => {
        const next = { ...o, boosterId: action.boosterId, updatedAt: at };
        if (action.boosterId && o.status === ORDER_STATUS.PENDING) {
          next.status = ORDER_STATUS.IN_PROGRESS;
          next.progress = 0;
        }
        if (!action.boosterId && o.status === ORDER_STATUS.IN_PROGRESS) {
          next.status = ORDER_STATUS.PENDING;
          next.progress = 0;
        }
        return next;
      });

    default:
      return orders;
  }
}

export function OrdersProvider({ children }) {
  const { user } = useAuth();
  const [orders, dispatch] = usePersistentReducer(
    KEYS.orders,
    ordersReducer,
    getInitialOrders,
    isValidOrders,
  );

  /**
   * data: { gameId, gameName, currentRank, targetRank, server, options, promo,
   *         comment, price, etaMin, etaMax }
   */
  const createOrder = useCallback(
    (data) => {
      if (!user) return null;
      const now = new Date().toISOString();
      const order = {
        id: uid('ord'),
        userId: user.id,
        options: [],
        promo: null,
        comment: '',
        status: ORDER_STATUS.PENDING,
        progress: 0,
        boosterId: null,
        ...data,
        createdAt: now,
        updatedAt: now,
      };
      dispatch({ type: 'CREATE', order, at: now });
      return order;
    },
    [user, dispatch],
  );

  const cancelOrder = useCallback(
    (id) => dispatch({ type: 'CANCEL', id, at: new Date().toISOString() }),
    [dispatch],
  );

  const takeOrder = useCallback(
    (id) => {
      if (!user) return;
      dispatch({ type: 'TAKE', id, boosterId: user.id, at: new Date().toISOString() });
    },
    [user, dispatch],
  );

  const setProgress = useCallback(
    (id, progress) =>
      dispatch({ type: 'SET_PROGRESS', id, progress, at: new Date().toISOString() }),
    [dispatch],
  );

  const completeOrder = useCallback(
    (id) => dispatch({ type: 'COMPLETE', id, at: new Date().toISOString() }),
    [dispatch],
  );

  const setStatus = useCallback(
    (id, status) =>
      dispatch({ type: 'ADMIN_SET_STATUS', id, status, at: new Date().toISOString() }),
    [dispatch],
  );

  const assignBooster = useCallback(
    (id, boosterId) =>
      dispatch({ type: 'ASSIGN_BOOSTER', id, boosterId: boosterId || null, at: new Date().toISOString() }),
    [dispatch],
  );

  // ---- селекторы ----
  const getOrdersByUser = useCallback(
    (userId) => orders.filter((o) => o.userId === userId),
    [orders],
  );
  const getAvailableOrders = useCallback(
    () => orders.filter((o) => o.status === ORDER_STATUS.PENDING),
    [orders],
  );
  const getBoosterOrders = useCallback(
    (boosterId) => orders.filter((o) => o.boosterId === boosterId),
    [orders],
  );
  const hasDoneOrder = useCallback(
    (userId) => orders.some((o) => o.userId === userId && o.status === ORDER_STATUS.DONE),
    [orders],
  );

  const value = useMemo(
    () => ({
      orders,
      createOrder,
      cancelOrder,
      takeOrder,
      setProgress,
      completeOrder,
      setStatus,
      assignBooster,
      getOrdersByUser,
      getAvailableOrders,
      getBoosterOrders,
      hasDoneOrder,
    }),
    [
      orders,
      createOrder,
      cancelOrder,
      takeOrder,
      setProgress,
      completeOrder,
      setStatus,
      assignBooster,
      getOrdersByUser,
      getAvailableOrders,
      getBoosterOrders,
      hasDoneOrder,
    ],
  );

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>;
}
