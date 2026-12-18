import { useCallback, useMemo } from 'react';
import usePersistentReducer from './usePersistentReducer';
import { initialReviews } from '../data/reviews';
import { KEYS } from '../utils/storage';
import { uid } from '../utils/id';

function reviewsReducer(state, action) {
  switch (action.type) {
    case 'ADD':
      return [action.review, ...state];
    case 'REMOVE':
      return state.filter((r) => r.id !== action.id);
    default:
      return state;
  }
}

/** Отзывы с сохранением в localStorage. Список отсортирован: новые первыми. */
export default function useReviews() {
  const [list, dispatch] = usePersistentReducer(
    KEYS.reviews,
    reviewsReducer,
    () => initialReviews,
    Array.isArray,
  );

  const reviews = useMemo(
    () => [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [list],
  );

  const addReview = useCallback(
    ({ userId, author, gameId, rating, text }) => {
      const review = {
        id: uid('rev'),
        userId,
        author,
        gameId,
        rating,
        text: text.trim(),
        createdAt: new Date().toISOString(),
      };
      dispatch({ type: 'ADD', review });
      return review;
    },
    [dispatch],
  );

  const removeReview = useCallback((id) => dispatch({ type: 'REMOVE', id }), [dispatch]);

  return { reviews, addReview, removeReview };
}
