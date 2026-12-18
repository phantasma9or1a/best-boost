import { useEffect, useReducer } from 'react';
import { loadStorage, saveStorage } from '../utils/storage';

/**
 * useReducer с автосохранением в localStorage.
 * При первом запуске (или при повреждённых данных) берёт getInitial().
 */
export default function usePersistentReducer(key, reducer, getInitial, isValid) {
  const [state, dispatch] = useReducer(reducer, undefined, () => {
    const stored = loadStorage(key, null);
    if (stored !== null && (!isValid || isValid(stored))) return stored;
    return getInitial();
  });

  useEffect(() => {
    saveStorage(key, state);
  }, [key, state]);

  return [state, dispatch];
}
