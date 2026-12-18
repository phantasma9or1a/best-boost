export const STORAGE_PREFIX = 'bestboost:';

export const KEYS = {
  auth: 'auth',
  orders: 'orders',
  reviews: 'reviews',
  promos: 'promos',
};

const withPrefix = (key) => `${STORAGE_PREFIX}${key}`;

export function loadStorage(key, fallback = null) {
  try {
    const raw = localStorage.getItem(withPrefix(key));
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveStorage(key, value) {
  try {
    localStorage.setItem(withPrefix(key), JSON.stringify(value));
  } catch (err) {
    console.warn('[storage] не удалось сохранить данные', err);
  }
}

export function removeStorage(key) {
  try {
    localStorage.removeItem(withPrefix(key));
  } catch {
    /* localStorage недоступен — ничего страшного */
  }
}

/** Удаляет ВСЕ данные приложения (любые ключи с префиксом bestboost:). */
export function resetDemoData() {
  try {
    const toRemove = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key && key.startsWith(STORAGE_PREFIX)) toRemove.push(key);
    }
    toRemove.forEach((key) => localStorage.removeItem(key));
  } catch {
    /* localStorage недоступен */
  }
}
