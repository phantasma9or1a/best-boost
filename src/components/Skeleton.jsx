import styles from './Skeleton.module.css';

export default function Skeleton({ height = 16, width = '100%', radius = 10 }) {
  return <div className={styles.skeleton} style={{ height, width, borderRadius: radius }} aria-hidden="true" />;
}

/** Заглушка карточки заказа на время «загрузки». */
export function OrderCardSkeleton() {
  return (
    <div className={styles.card} role="status" aria-label="Загрузка заказов">
      <Skeleton height={20} width="55%" />
      <Skeleton height={32} width="80%" />
      <Skeleton height={10} />
      <Skeleton height={44} />
    </div>
  );
}
