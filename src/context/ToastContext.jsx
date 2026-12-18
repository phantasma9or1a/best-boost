import { createContext, useCallback, useMemo, useReducer } from 'react';
import { uid } from '../utils/id';

export const ToastContext = createContext(null);

const MAX_TOASTS = 4;

function toastReducer(state, action) {
  switch (action.type) {
    case 'ADD':
      return [...state, action.toast].slice(-MAX_TOASTS);
    case 'REMOVE':
      return state.filter((t) => t.id !== action.id);
    case 'CLEAR':
      return [];
    default:
      return state;
  }
}

export function ToastProvider({ children }) {
  const [toasts, dispatch] = useReducer(toastReducer, []);

  const dismiss = useCallback((id) => dispatch({ type: 'REMOVE', id }), []);

  const showToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = uid('toast');
    dispatch({ type: 'ADD', toast: { id, message, type, duration } });
    return id;
  }, []);

  const value = useMemo(
    () => ({
      toasts,
      showToast,
      dismiss,
      success: (message, duration) => showToast(message, 'success', duration),
      error: (message, duration) => showToast(message, 'error', duration ?? 5500),
      warning: (message, duration) => showToast(message, 'warning', duration),
      info: (message, duration) => showToast(message, 'info', duration),
    }),
    [toasts, showToast, dismiss],
  );

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}
