/** Дополнительные опции: percent — надбавка к базовой цене. */
export const OPTIONS = [
  {
    id: 'duo',
    label: 'Дуо с бустером (играть вместе)',
    short: 'Дуо с бустером',
    percent: 0.35,
    hint: 'Вы играете в одной команде с бустером.',
  },
  {
    id: 'stream',
    label: 'Стрим выполнения (Twitch/Discord)',
    short: 'Стрим выполнения',
    percent: 0.15,
    hint: 'Бустер транслирует игру, вы видите всё в реальном времени.',
  },
  {
    id: 'express',
    label: 'Экспресс-выполнение (приоритет x2)',
    short: 'Экспресс',
    percent: 0.25,
    hint: 'Заказ берут в работу первым, срок короче на 30%.',
  },
  {
    id: 'heroes',
    label: 'Выбор конкретных героев/агентов',
    short: 'Выбор героев/агентов',
    percent: 0.1,
    hint: 'Бустер играет только на выбранных вами персонажах.',
  },
];

export const getOptionById = (id) => OPTIONS.find((o) => o.id === id);

/** Желаемый срок. Не влияет на цену (цена считается по формуле), но видна бустеру. */
export const DEADLINES = [
  { id: 'flex', label: 'Без спешки' },
  { id: '7d', label: 'В течение 7 дней' },
  { id: '3d', label: 'В течение 3 дней' },
  { id: '24h', label: 'В течение 24 часов' },
];

export const getDeadlineLabel = (id) => DEADLINES.find((d) => d.id === id)?.label || null;
