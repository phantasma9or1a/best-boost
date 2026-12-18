import { initialPromos } from '../data/promos';
import { KEYS, loadStorage } from './storage';

/** Актуальные промокоды: из localStorage (их меняет админ) или стартовые. */
export function getPromos() {
  const stored = loadStorage(KEYS.promos, null);
  return Array.isArray(stored) ? stored : initialPromos;
}
