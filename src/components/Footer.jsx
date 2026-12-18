import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Zap, ShieldCheck, RotateCcw } from 'lucide-react';
import { resetDemoData } from '../utils/storage';
import styles from './Footer.module.css';

export default function Footer() {
  const [confirming, setConfirming] = useState(false);

  // Сбрасываем подтверждение, если пользователь передумал
  useEffect(() => {
    if (!confirming) return undefined;
    const timer = setTimeout(() => setConfirming(false), 4000);
    return () => clearTimeout(timer);
  }, [confirming]);

  const handleReset = () => {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    resetDemoData();
    window.location.assign('/');
  };

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.grid}`}>
        <div className={styles.brand}>
          <Link to="/" className={styles.logo} aria-label="Best Boost — на главную">
            <span className={styles.logoMark}>
              <Zap size={16} fill="currentColor" />
            </span>
            <span className={styles.logoText}>
              Best<span className="accent">Boost</span>
            </span>
          </Link>
          <p className={styles.about}>
            Повышаем рейтинг в CS2, Dota 2, Deadlock, Valorant, League of Legends и Apex Legends.
            Заказ, прогресс и отчёты — в личном кабинете.
          </p>
          <span className={styles.safe}>
            <ShieldCheck size={16} aria-hidden="true" />
            VPN-защита аккаунта и гарантия результата
          </span>
        </div>

        <nav className={styles.col} aria-label="Разделы сайта">
          <h3 className={styles.colTitle}>Разделы</h3>
          <Link to="/">Главная</Link>
          <Link to="/promo">Акции</Link>
          <Link to="/reviews">Отзывы</Link>
          <Link to="/order">Заказать буст</Link>
        </nav>

        <div className={styles.col}>
          <h3 className={styles.colTitle}>Поддержка</h3>
          <span>Круглосуточно, 24/7</span>
          <span>support@bestboost.demo</span>
          <span>Демо-проект без реальных платежей</span>
        </div>
      </div>

      <div className={`container ${styles.bottom}`}>
        <span>© {new Date().getFullYear()} Best Boost. Учебный демо-проект.</span>
        <button
          type="button"
          className={`${styles.reset} ${confirming ? styles.resetConfirm : ''}`}
          onClick={handleReset}
        >
          <RotateCcw size={14} aria-hidden="true" />
          {confirming ? 'Нажмите ещё раз для сброса' : 'Сбросить демо-данные'}
        </button>
      </div>
    </footer>
  );
}
