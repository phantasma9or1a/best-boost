import { Zap } from 'lucide-react';
import styles from './Navbar.module.css';

export default function Navbar() {
  return (
    <header className={`${styles.header} ${styles.solid}`}>
      <div className={`container ${styles.inner}`}>
        <a href="#main" className={styles.logo} aria-label="Best Boost — на главную">
          <span className={styles.logoMark}><Zap size={18} fill="currentColor" /></span>
          <span className={styles.logoText}>Best<span className="accent">Boost</span></span>
        </a>
        <span className={styles.homeLabel}>Игровой бустинг</span>
      </div>
    </header>
  );
}
