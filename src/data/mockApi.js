import * as gamesModule from './games';
import * as reviewsModule from './reviews';

const gamesList = Object.values(gamesModule).find(Array.isArray) || [];
const reviewsList = Object.values(reviewsModule).find(Array.isArray) || [];

export function fetchHomeDataMock() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        games: gamesList,
        reviews: reviewsList.slice(0, 3),
      });
    }, 600);
  });
}
