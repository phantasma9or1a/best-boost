/** discount — скидка в процентах. validUntil — последний день действия (включительно). */
export const initialPromos = [
  {
    id: 'promo-boost15',
    code: 'BOOST15',
    discount: 15,
    title: 'Зимний рывок',
    description: 'Скидка 15% на любой буст рейтинга в любой из шести игр.',
    validFrom: '2026-12-01',
    validUntil: '2027-01-31',
  },
  {
    id: 'promo-start20',
    code: 'START20',
    discount: 20,
    title: 'Первый заказ',
    description: 'Скидка 20% для тех, кто заказывает буст впервые.',
    validFrom: '2026-11-15',
    validUntil: '2027-02-28',
  },
  {
    id: 'promo-cyber10',
    code: 'CYBER10',
    discount: 10,
    title: 'Киберпятница',
    description: 'Скидка 10% на дуо-буст и стрим выполнения до конца года.',
    validFrom: '2026-11-20',
    validUntil: '2026-12-31',
  },
];
