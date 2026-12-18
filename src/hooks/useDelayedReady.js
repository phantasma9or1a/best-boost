import { useEffect, useState } from 'react';

/** Возвращает true через ms миллисекунд: нужен для показа скелетонов при открытии страницы. */
export default function useDelayedReady(ms = 400) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), ms);
    return () => clearTimeout(timer);
  }, [ms]);
  return ready;
}
