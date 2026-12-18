import { initialReviews } from '../data/reviews';
import { KEYS, loadStorage } from './storage';

/** Актуальные отзывы: сохранённые в localStorage или стартовые. Новые — первыми. */
export function getReviews() {
  const stored = loadStorage(KEYS.reviews, null);
  const list = Array.isArray(stored) ? stored : initialReviews;
  return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}
