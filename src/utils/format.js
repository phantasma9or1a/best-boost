const currency = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
});

export const formatCurrency = (value) => currency.format(Math.round(Number(value) || 0));

export const formatNumber = (value) => new Intl.NumberFormat('ru-RU').format(Number(value) || 0);

const dateFmt = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
const dateTimeFmt = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatDate(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : dateFmt.format(d);
}

export function formatDateTime(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : dateTimeFmt.format(d);
}

/** formatEta(8, 12) -> "8–12 ч" */
export function formatEta(min, max) {
  if (!max) return '—';
  return min === max ? `${max} ч` : `${min}–${max} ч`;
}

/** plural(5, ['ранг', 'ранга', 'рангов']) -> "рангов" */
export function plural(n, forms) {
  const abs = Math.abs(n) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return forms[2];
  if (last > 1 && last < 5) return forms[1];
  if (last === 1) return forms[0];
  return forms[2];
}

/** orderNumber('ord-1005') -> "1005"; orderNumber('ord-lq3k9x2a8f') -> "2A8F" (короткий код) */
export function orderNumber(id) {
  const raw = String(id || '').replace(/^ord-/, '');
  return /^\d+$/.test(raw) ? raw : raw.slice(-5).toUpperCase();
}

/** Сегодняшняя дата в формате YYYY-MM-DD (по локальному времени). */
export function todayISO(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Дата вида YYYY-MM-DD для показа (полдень, чтобы не сдвигалась из-за часового пояса). */
export const formatDay = (dateStr) => formatDate(`${dateStr}T12:00:00`);

/** Сколько дней осталось до конца указанного дня (включительно). */
export function daysLeft(dateStr, now = new Date()) {
  const end = new Date(`${dateStr}T23:59:59`);
  return Math.max(0, Math.ceil((end - now) / 86400000));
}
