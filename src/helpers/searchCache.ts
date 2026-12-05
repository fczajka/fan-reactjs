import type { FoodResponse } from '@interfaces';

// Bump the version when the shape or ranking of search results changes, so
// returning visitors don't keep stale results.
const PREFIX = 'search:v2:';
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

/** localStorage keys the app uses for other things. */
const APP_KEYS = new Set([
  'calculator',
  'recentSearches',
  'lastFoodName',
  'lastFoodList',
  'persist:root',
]);

interface CacheEntry {
  savedAt: number;
  foods: FoodResponse[];
}

export function readSearchCache(
  query: string,
  now = Date.now(),
  storage: Storage = localStorage,
): FoodResponse[] | null {
  try {
    const raw = storage.getItem(PREFIX + query);
    if (!raw) return null;
    const entry = JSON.parse(raw) as Partial<CacheEntry>;
    if (
      typeof entry.savedAt !== 'number' ||
      !Array.isArray(entry.foods) ||
      now - entry.savedAt > MAX_AGE_MS
    ) {
      storage.removeItem(PREFIX + query);
      return null;
    }
    return entry.foods;
  } catch {
    return null;
  }
}

export function writeSearchCache(
  query: string,
  foods: FoodResponse[],
  now = Date.now(),
  storage: Storage = localStorage,
) {
  const entry: CacheEntry = { savedAt: now, foods };
  try {
    storage.setItem(PREFIX + query, JSON.stringify(entry));
  } catch {
    // Storage full or blocked: the search still works, just uncached.
  }
}

/**
 * Removes what older versions stored: search results under the bare query
 * ("banana") that never expired, and the closed-popup flag ("modal").
 */
export function removeLegacyStorage(storage: Storage = localStorage) {
  for (const key of Object.keys(storage)) {
    if (APP_KEYS.has(key) || key.startsWith('search:')) continue;
    if (key === 'modal' || /^[A-Za-z\s]+$/.test(key)) storage.removeItem(key);
  }
}
