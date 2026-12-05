import type { FoodResponse } from '@interfaces';

// Saved searches never expire: FoodData Central changes rarely. Bump the
// version when the shape, ranking or nutrients of search results change, so
// returning visitors get fresh results instead of what an older release
// saved. v3: only the 6 nutrients the app shows (about 8 times smaller).
const PREFIX = 'search:v3:';

/** localStorage keys the app uses for other things. */
const APP_KEYS = new Set([
  'calculator',
  'recentSearches',
  'lastFoodName',
  'lastFoodList',
  'persist:root',
]);

/** All keys in a Storage, read through the standard Storage API. */
function storageKeys(storage: Storage) {
  const keys: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key !== null) keys.push(key);
  }
  return keys;
}

interface CacheEntry {
  /** When the search was saved; the oldest go first when storage is full. */
  savedAt: number;
  foods: FoodResponse[];
}

export function readSearchCache(
  query: string,
  storage: Storage = localStorage,
): FoodResponse[] | null {
  try {
    const raw = storage.getItem(PREFIX + query);
    if (!raw) return null;
    const entry = JSON.parse(raw) as Partial<CacheEntry>;
    if (!Array.isArray(entry.foods)) {
      storage.removeItem(PREFIX + query);
      return null;
    }
    return entry.foods;
  } catch {
    return null;
  }
}

/**
 * Removes the oldest saved search to free space. Returns false when there is
 * nothing left to remove.
 */
export function evictOldestSearch(storage: Storage = localStorage) {
  let oldestKey: string | null = null;
  let oldestTime = Infinity;
  for (const key of storageKeys(storage)) {
    if (!key.startsWith('search:')) continue;
    let savedAt = -Infinity;
    try {
      const entry = JSON.parse(storage.getItem(key) ?? '') as {
        savedAt?: unknown;
      };
      if (typeof entry.savedAt === 'number') savedAt = entry.savedAt;
    } catch {
      // Unreadable entries go first.
    }
    if (savedAt < oldestTime) {
      oldestTime = savedAt;
      oldestKey = key;
    }
  }
  if (oldestKey === null) return false;
  storage.removeItem(oldestKey);
  return true;
}

/**
 * Writes to localStorage; when it is full, removes the oldest saved
 * searches until the value fits. Returns whether it was saved.
 */
export function setItemMakingRoom(
  key: string,
  value: string,
  storage: Storage = localStorage,
) {
  for (;;) {
    try {
      storage.setItem(key, value);
      return true;
    } catch {
      // Full (or blocked): free space, or give up when nothing is left.
      if (!evictOldestSearch(storage)) return false;
    }
  }
}

export function writeSearchCache(
  query: string,
  foods: FoodResponse[],
  now = Date.now(),
  storage: Storage = localStorage,
) {
  const entry: CacheEntry = { savedAt: now, foods };
  // If even an empty cache can't hold it, the search still works, uncached.
  setItemMakingRoom(PREFIX + query, JSON.stringify(entry), storage);
}

/**
 * Removes what older versions stored: saved searches from older cache
 * versions ("search:v2:banana") or under the bare query ("banana"), and the
 * closed-popup flag ("modal").
 */
export function removeLegacyStorage(storage: Storage = localStorage) {
  for (const key of storageKeys(storage)) {
    if (APP_KEYS.has(key) || key.startsWith(PREFIX)) continue;
    if (
      key.startsWith('search:') ||
      key === 'modal' ||
      /^[A-Za-z\s]+$/.test(key)
    ) {
      storage.removeItem(key);
    }
  }
}
