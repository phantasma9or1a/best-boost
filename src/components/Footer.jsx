import { ShieldCheck } from 'lucide-react';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.grid}`}>
        <div className={styles.brand}>
          <div className={styles.logo}>
            <span className={styles.logoText}>Best<span className="accent">Boost</span></span>
          </div>
          <p className={styles.about}>
            Повышаем рейтинг в CS2, Dota 2, Deadlock, Valorant, League of Legends и Apex Legends.
          </p>
          <span className={styles.safe}>
            <ShieldCheck size={16} aria-hidden="true" />
            VPN-защита аккаунта и гарантия результата
          </span>
        </div>
        <div className={styles.col}>
          <h3 className={styles.colTitle}>Поддержка</h3>
          <span>Круглосуточно, 24/7</span>
          <span>support@bestboost.demo</span>
          <span>Демо-проект без реальных платежей</span>
        </div>
      </div>
      <div className={`container ${styles.bottom}`}>
        <span>© {new Date().getFullYear()} Best Boost. Учебный демо-проект.</span>
      </div>
    </footer>
  );
}
