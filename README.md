# Best Boost

Демонстрационная многостраничная SPA-версия сервиса заказа бустинга рейтинга в онлайн-играх: CS2, Dota 2, Deadlock, Valorant, League of Legends, Apex Legends.
Эстетика Cyber-Esports / Dark Glassmorphism. Без бэкенда: все данные хранятся в `localStorage`.

## Запуск

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production-сборка в dist/
npm run preview   # просмотр сборки
```

## Режим лабораторной работы

Главная страница (`/`) сохраняет интерактивность. Остальные разделы доступны для просмотра и переходов через навигацию, но их формы, переключатели, фильтры и кнопки действий отключены. Для просмотра страниц авторизация не требуется.

## Тестовые аккаунты (пароль для всех: `test1234`)

| Роль    | Email             | Имя            | Куда попадает |
|---------|-------------------|----------------|---------------|
| Клиент  | client@test.ru    | AlexGamer      | `/dashboard`  |
| Бустер  | booster@test.ru   | ProBooster_Pro | `/dashboard`  |
| Админ   | admin@test.ru     | AdminMaster    | `/admin`      |

На странице `/login` есть кнопки быстрого входа под каждой ролью. Кнопка «Сбросить демо-данные» в футере возвращает всё к начальному состоянию.

## Стек и выбор стилизации

React 18, Vite, React Router v6, Context + useReducer (без Redux), `lucide-react`.
Стили: **CSS Modules + CSS-переменные**. Дизайн строится на точных токенах (цвета, радиусы, `blur`), которые лежат в `:root` (`src/styles/global.css`).
Сложные эффекты (свечение, размытые световые пятна) пишутся на чистом CSS без цепочек utility-классов, а стили каждого компонента изолированы.
Градиент используется сдержанно: только знак логотипа и главный заголовок на главной. Остальные акценты однотонные (малиновый и бирюзовый).

## Расчёт цены (`src/utils/pricing.js`)

- **База** = сумма по шагам между рангами `цена_за_шаг × множитель`. Множитель шага растёт от 1.0 (первый шаг) до 1.6 (последний).
- **Опции** добавляют процент к базе: дуо +35%, стрим +15%, экспресс +25%, выбор героев +10%.
- **Промокод** вычитается из итога: `BOOST15` −15%, `START20` −20%, `CYBER10` −10% (проверяются срок действия и существование).
- **Срок**: 4–6 часов на шаг, −30% при «Экспресс».
- Желаемый срок («Без спешки», 24 часа и т. д.) цену не меняет, он виден бустеру.

## Роли и маршруты

| Маршрут      | Доступ                      |
|--------------|-----------------------------|
| `/`, `/login`, `/promo`, `/reviews` | все |
| `/order`     | клиент                      |
| `/dashboard` | клиент, бустер              |
| `/admin`     | админ                       |

Защита: `ProtectedRoute`. Гость перенаправляется на `/login` и после входа возвращается туда, откуда пришёл (вместе с параметрами `?game=` и `?promo=`).

## Структура

```
src/
  components/  Navbar, Footer, Layout, Button, Card, Field, Tabs, Toggle, Modal, ConfirmDialog,
               Toast, ProgressBar, OrderCard, ReviewCard, StarRating, Badge,
               EmptyState, Skeleton, Spinner, ProtectedRoute, ErrorBoundary
  pages/       Home, Login, Promo, Reviews, OrderForm, Dashboard (+ dashboard/), Admin (+ admin/), NotFound
  context/     AuthContext, OrdersContext, ToastContext
  hooks/       useAuth, useOrders, useToast, useForm, useReviews, usePromos, usePersistentReducer, useDelayedReady
  data/        games, reviews, promos, options, users, orders, constants
  utils/       pricing, validation, format, storage, access, clipboard, delay, id, promos, reviews
```

## Ключи localStorage

Все ключи с префиксом `bestboost:`: `auth` (пользователи и сессия), `orders`, `reviews`, `promos`.
Пароли в демо хранятся открытым текстом, в реальном проекте так делать нельзя.
