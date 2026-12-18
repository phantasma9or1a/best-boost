import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import ErrorBoundary from './ErrorBoundary';
import { PageLoader } from './Spinner';
import styles from './Layout.module.css';

const TITLES = {
  '/': 'Best Boost — бустинг рейтинга в играх',
  '/login': 'Вход и регистрация — Best Boost',
  '/promo': 'Акции и промокоды — Best Boost',
  '/reviews': 'Отзывы клиентов — Best Boost',
  '/order': 'Оформление заказа — Best Boost',
  '/dashboard': 'Личный кабинет — Best Boost',
  '/admin': 'Админ-панель — Best Boost',
};

export default function Layout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = TITLES[pathname] || 'Страница не найдена — Best Boost';
  }, [pathname]);

  return (
    <div className={styles.shell}>
      <a href="#main" className={styles.skip}>
        Перейти к содержимому
      </a>

      {/* Размытые световые пятна на чёрном фоне */}
      <div className={styles.ambient} aria-hidden="true">
        <span className={`${styles.blob} ${styles.magenta}`} />
        <span className={`${styles.blob} ${styles.teal}`} />
        <span className={styles.grid} />
      </div>

      <Navbar />

      <main id="main" tabIndex={-1} className={styles.main}>
        {/* key сбрасывает ошибку при переходе на другую страницу */}
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<PageLoader />}>
            <div key={pathname} className={`page-enter ${pathname === '/' ? '' : 'read-only-page'}`}>
              <Outlet />
            </div>
          </Suspense>
        </ErrorBoundary>
      </main>

      <Footer />
    </div>
  );
}
