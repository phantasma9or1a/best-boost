import { useContext } from 'react';
import { OrdersContext } from '../context/OrdersContext';

export function useOrders() {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error('useOrders должен использоваться внутри <OrdersProvider>');
  return ctx;
}

export default useOrders;
