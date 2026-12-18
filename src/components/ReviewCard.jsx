import Card from './Card';
import StarRating from './StarRating';
import { getGameById } from '../data/games';
import { formatDate } from '../utils/format';
import styles from './ReviewCard.module.css';

export default function ReviewCard({ review, actions }) {
  const game = getGameById(review.gameId);
  return (
    <Card as="article" hover className={styles.card}>
      <header className={styles.head}>
        <div className={styles.avatar} aria-hidden="true">
          {review.author.charAt(0).toUpperCase()}
        </div>
        <div className={styles.who}>
          <span className={styles.name}>{review.author}</span>
          <time className={styles.date} dateTime={review.createdAt}>
            {formatDate(review.createdAt)}
          </time>
        </div>
        {game && <span className={styles.game}>{game.short}</span>}
      </header>
      <StarRating value={review.rating} />
      <p className={styles.text}>{review.text}</p>
      {actions && <div className={styles.actions}>{actions}</div>}
    </Card>
  );
}
