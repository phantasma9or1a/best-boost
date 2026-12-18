import Button from '../components/Button';
import styles from './NotFound.module.css';

export default function NotFound() {
  return (
    <section className={`container ${styles.wrap}`}>
      <span className={`${styles.code} tabular`}>404</span>
      <h1 className={styles.title}>Страница не найдена</h1>
      <p className={styles.text}>Возможно, ссылка устарела или адрес введён с ошибкой.</p>
      <Button to="/" size="lg">
        На главную
      </Button>
    </section>
  );
}
