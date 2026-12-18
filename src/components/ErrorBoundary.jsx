import { Component } from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';
import { resetDemoData } from '../utils/storage';
import styles from './ErrorBoundary.module.css';

/** Перехватывает ошибки рендера. fullScreen — для корневого уровня. */
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info?.componentStack);
  }

  handleRetry = () => this.setState({ error: null });

  handleReset = () => {
    resetDemoData();
    window.location.assign('/');
  };

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <div className={`${styles.wrap} ${this.props.fullScreen ? styles.full : ''}`} role="alert">
        <div className={styles.card}>
          <span className={styles.icon}>
            <AlertTriangle size={28} aria-hidden="true" />
          </span>
          <h1 className={styles.title}>Что-то пошло не так</h1>
          <p className={styles.text}>
            На странице произошла ошибка. Попробуйте обновить её. Если ошибка повторяется,
            сбросьте демо-данные: возможно, сохранённые данные повреждены.
          </p>
          {import.meta.env.DEV && <pre className={styles.details}>{String(error?.message || error)}</pre>}
          <div className={styles.actions}>
            <button type="button" className={styles.primary} onClick={this.handleRetry}>
              <RotateCcw size={16} aria-hidden="true" /> Попробовать снова
            </button>
            <a className={styles.secondary} href="/">
              <Home size={16} aria-hidden="true" /> На главную
            </a>
            <button type="button" className={styles.secondary} onClick={this.handleReset}>
              Сбросить демо-данные
            </button>
          </div>
        </div>
      </div>
    );
  }
}
