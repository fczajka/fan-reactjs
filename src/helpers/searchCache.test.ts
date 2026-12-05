import { describe, expect, it } from 'vitest';
import {
  evictOldestSearch,
  readSearchCache,
  removeLegacyStorage,
  setItemMakingRoom,
  writeSearchCache,
} from './searchCache';
import { loadCalculatorState, saveCalculatorState } from '../store/persistence';
import { banana } from '../test/fixtures';

const YEAR = 365 * 24 * 60 * 60 * 1000;

/** A Storage that throws like a full localStorage past `limit` characters. */
class LimitedStorage implements Storage {
  private items = new Map<string, string>();
  constructor(private limit: number) {}

  get length() {
    return this.items.size;
  }
  key(index: number) {
    return [...this.items.keys()][index] ?? null;
  }
  getItem(key: string) {
    return this.items.get(key) ?? null;
  }
  removeItem(key: string) {
    this.items.delete(key);
  }
  clear() {
    this.items.clear();
  }
  setItem(key: string, value: string) {
    let used = key.length + value.length;
    for (const [k, v] of this.items) {
      if (k !== key) used += k.length + v.length;
    }
    if (used > this.limit) {
      throw new DOMException('Storage is full', 'QuotaExceededError');
    }
    this.items.set(key, value);
  }
  keys() {
    return [...this.items.keys()];
  }
}

const entrySize = JSON.stringify({ savedAt: 0, foods: [banana] }).length + 20;

describe('search cache', () => {
  it('keeps saved searches with no expiry', () => {
    writeSearchCache('banana', [banana], Date.now() - 5 * YEAR);
    expect(readSearchCache('banana')).toEqual([banana]);
  });

  it('ignores results saved by older versions under the bare query', () => {
    localStorage.setItem('banana', JSON.stringify([banana]));
    expect(readSearchCache('banana')).toBeNull();
  });

  it('removes the oldest searches when storage is full', () => {
    const storage = new LimitedStorage(entrySize * 3);
    writeSearchCache('apple', [banana], 1, storage);
    writeSearchCache('banana', [banana], 2, storage);
    writeSearchCache('cherry', [banana], 3, storage);

    writeSearchCache('date', [banana], 4, storage);

    expect(storage.keys().sort()).toEqual([
      'search:v4:banana',
      'search:v4:cherry',
      'search:v4:date',
    ]);
    expect(readSearchCache('date', storage)).toEqual([banana]);
  });

  it('gives up without throwing when nothing can be removed', () => {
    const storage = new LimitedStorage(10);
    expect(() =>
      writeSearchCache('banana', [banana], 1, storage),
    ).not.toThrow();
    expect(setItemMakingRoom('x', 'a'.repeat(100), storage)).toBe(false);
    expect(evictOldestSearch(storage)).toBe(false);
  });

  it('makes room for the calculator by removing saved searches', () => {
    const storage = new LimitedStorage(entrySize * 2);
    writeSearchCache('apple', [banana], 1, storage);
    writeSearchCache('banana', [banana], 2, storage);
    const calculator = {
      nextId: 1,
      foods: [
        {
          id: 0,
          fdcId: 1,
          name: 'x'.repeat(entrySize / 2),
          grams: 100,
          per100g: {
            energy: 1,
            carbohydrate: 1,
            sugars: 1,
            protein: 1,
            fat: 1,
            fiber: 1,
          },
        },
      ],
    };

    saveCalculatorState(calculator, storage);

    expect(loadCalculatorState(storage)).toEqual(calculator);
    expect(storage.keys()).not.toContain('search:v4:apple');
  });
});

describe('removeLegacyStorage', () => {
  it('removes older saved searches and the popup flag, and keeps app data', () => {
    const kept = {
      calculator: '{}',
      recentSearches: '[]',
      lastFoodName: 'banana',
      lastFoodList: '[]',
      'persist:root': '{}',
      'search:v4:banana': '{}',
    };
    for (const [key, value] of Object.entries(kept)) {
      localStorage.setItem(key, value);
    }
    localStorage.setItem('search:v2:banana', '{}');
    localStorage.setItem('search:v3:banana', '{}');
    localStorage.setItem('banana', '[]');
    localStorage.setItem('chicken breast', '[]');
    localStorage.setItem('modal', 'true');

    removeLegacyStorage();

    expect(Object.keys(localStorage).sort()).toEqual(Object.keys(kept).sort());
  });
});
