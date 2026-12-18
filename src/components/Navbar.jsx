import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Zap, Menu, X, LogIn, LogOut } from 'lucide-react';
import Button from './Button';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { ROLE_LABELS } from '../data/constants';
import styles from './Navbar.module.css';

/** Пункты меню зависят от роли. */
function getLinks() {
  // Все разделы доступны для просмотра в демонстрационной версии.
  return [
    { to: '/', label: 'Главная', end: true },
    { to: '/promo', label: 'Акции' },
    { to: '/reviews', label: 'Отзывы' },
    { to: '/order', label: 'Заказать буст' },
    { to: '/dashboard', label: 'Личный кабинет' },
    { to: '/admin', label: 'Админ-панель' },
  ];
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const { info } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const links = getLinks();

  // Закрываем меню при смене страницы
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const handleLogout = () => {
    navigate('/');
    logout();
    setOpen(false);
    info('Вы вышли из аккаунта');
  };

  const renderLinks = () =>
    links.map((link) => (
      <NavLink
        key={link.to}
        to={link.to}
        end={link.end}
        className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ''}`}
      >
        {link.label}
      </NavLink>
    ));

  const renderUser = () => (
    <div className={styles.userBox}>
      <div className={styles.avatar} aria-hidden="true">
        {user.name.charAt(0).toUpperCase()}
      </div>
      <div className={styles.userMeta}>
        <span className={styles.userName}>{user.name}</span>
        <span className={`${styles.role} ${styles[`role_${user.role}`]}`}>
          {ROLE_LABELS[user.role]}
        </span>
      </div>
      <button
        type="button"
        className={styles.iconBtn}
        onClick={handleLogout}
        aria-label="Выйти из аккаунта"
        title="Выйти"
      >
        <LogOut size={18} />
      </button>
    </div>
  );

  return (
    <header className={`${styles.header} ${scrolled || open ? styles.solid : ''}`}>
      <div className={`container ${styles.inner}`}>
        <Link to="/" className={styles.logo} aria-label="Best Boost — на главную">
          <span className={styles.logoMark}>
            <Zap size={18} fill="currentColor" />
          </span>
          <span className={styles.logoText}>
            Best<span className="accent">Boost</span>
          </span>
        </Link>

        <nav className={styles.desktopNav} aria-label="Основная навигация">
          {renderLinks()}
        </nav>

        <div className={styles.desktopAuth}>
          {user ? (
            renderUser()
          ) : (
            <Button to="/login" size="sm" icon={LogIn}>
              Войти
            </Button>
          )}
        </div>

        <button
          type="button"
          className={styles.burger}
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div id="mobile-menu" className={styles.mobile}>
          <nav className={styles.mobileNav} aria-label="Мобильная навигация">
            {renderLinks()}
          </nav>
          <div className={styles.mobileAuth}>
            {user ? (
              renderUser()
            ) : (
              <Button to="/login" fullWidth icon={LogIn}>
                Войти или зарегистрироваться
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
