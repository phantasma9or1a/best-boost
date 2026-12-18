const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_RE = /^[\p{L}\d_.-]+$/u;

export function validateEmail(value) {
  const v = String(value || '').trim();
  if (!v) return 'Введите email';
  if (!EMAIL_RE.test(v)) return 'Некорректный email, пример: name@mail.ru';
  return '';
}

export function validatePassword(value) {
  if (!value) return 'Введите пароль';
  if (value.length < 8) return 'Минимум 8 символов';
  return '';
}

export function validateName(value) {
  const v = String(value || '').trim();
  if (!v) return 'Введите имя';
  if (v.length < 3) return 'Минимум 3 символа';
  if (v.length > 24) return 'Максимум 24 символа';
  if (!NAME_RE.test(v)) return 'Только буквы, цифры и символы _ . -';
  return '';
}

export function validateConfirm(password, confirm) {
  if (!confirm) return 'Повторите пароль';
  if (password !== confirm) return 'Пароли не совпадают';
  return '';
}

/** Оставляет в объекте только поля с непустыми ошибками. */
const compact = (errors) =>
  Object.fromEntries(Object.entries(errors).filter(([, message]) => Boolean(message)));

export const validateLoginForm = ({ email, password }) =>
  compact({ email: validateEmail(email), password: validatePassword(password) });

export const validateRegisterForm = ({ name, email, password, confirm }) =>
  compact({
    name: validateName(name),
    email: validateEmail(email),
    password: validatePassword(password),
    confirm: validateConfirm(password, confirm),
  });

/** Желаемый ранг должен быть строго выше текущего. */
export function validateRanks(currentIdx, targetIdx) {
  if (currentIdx < 0 || targetIdx < 0) return 'Выберите текущий и желаемый ранг';
  if (targetIdx <= currentIdx) return 'Желаемый ранг должен быть строго выше текущего';
  return '';
}

/** Профиль: новый пароль необязателен, но если введён — проверяем его и подтверждение. */
export const validateProfileForm = ({ name, email, password, confirm }) =>
  compact({
    name: validateName(name),
    email: validateEmail(email),
    password: password ? validatePassword(password) : '',
    confirm: password ? validateConfirm(password, confirm) : '',
  });

/** Отзыв: игра, оценка 1–5 и текст 10–500 символов. */
export function validateReview({ gameId, rating, text }) {
  const t = String(text || '').trim();
  return compact({
    gameId: gameId ? '' : 'Выберите игру',
    rating: rating >= 1 && rating <= 5 ? '' : 'Поставьте оценку от 1 до 5',
    text: !t
      ? 'Напишите пару слов об опыте'
      : t.length < 10
        ? 'Минимум 10 символов'
        : t.length > 500
          ? 'Максимум 500 символов'
          : '',
  });
}

/** Новая акция (админ). existingCodes — уже занятые коды. */
export function validatePromoForm({ code, discount, title, validUntil }, existingCodes = [], today = '') {
  const c = String(code || '').trim().toUpperCase();
  const t = String(title || '').trim();
  const d = Number(discount);
  return compact({
    code: !c
      ? 'Введите код'
      : !/^[A-Z0-9_-]{3,16}$/.test(c)
        ? '3–16 символов: латиница, цифры, _ и -'
        : existingCodes.some((x) => x.toUpperCase() === c)
          ? 'Такой промокод уже есть'
          : '',
    discount:
      discount === '' || discount === null || discount === undefined
        ? 'Укажите скидку'
        : !Number.isInteger(d) || d < 1 || d > 90
          ? 'Целое число от 1 до 90'
          : '',
    title: t.length < 3 ? 'Минимум 3 символа' : t.length > 40 ? 'Максимум 40 символов' : '',
    validUntil: !validUntil ? 'Укажите дату окончания' : validUntil < today ? 'Дата не может быть в прошлом' : '',
  });
}
