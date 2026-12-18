/** Короткий уникальный id с префиксом: uid('ord') -> "ord-lq3k9x2a8f" */
export const uid = (prefix = 'id') =>
  `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
