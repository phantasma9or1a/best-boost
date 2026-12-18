import { useState } from 'react';
import { Star } from 'lucide-react';
import styles from './StarRating.module.css';

/** Без onChange — только показ. С onChange — выбор оценки от 1 до 5. */
export default function StarRating({ value = 0, onChange, size = 18 }) {
  const [hover, setHover] = useState(0);
  const interactive = typeof onChange === 'function';
  const shown = interactive && hover ? hover : value;

  if (!interactive) {
    return (
      <span className={styles.row} role="img" aria-label={`Оценка ${value} из 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            size={size}
            className={n <= Math.round(value) ? styles.on : styles.off}
            fill={n <= Math.round(value) ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        ))}
      </span>
    );
  }

  return (
    <span className={styles.row} role="radiogroup" aria-label="Оценка" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} из 5`}
          className={styles.btn}
          onClick={() => onChange(n)}
          onMouseEnter={() => setHover(n)}
        >
          <Star
            size={size}
            className={n <= shown ? styles.on : styles.off}
            fill={n <= shown ? 'currentColor' : 'none'}
          />
        </button>
      ))}
    </span>
  );
}
