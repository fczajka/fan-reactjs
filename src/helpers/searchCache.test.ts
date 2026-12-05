import { describe, expect, it } from 'vitest';
import {
  readSearchCache,
  removeLegacyStorage,
  writeSearchCache,
} from './searchCache';
import { banana } from '../test/fixtures';

const DAY = 24 * 60 * 60 * 1000;

describe('search cache', () => {
  it('returns cached results for a week', () => {
    writeSearchCache('banana', [banana], 0);
    expect(readSearchCache('banana', 6 * DAY)).toEqual([banana]);
  });

  it('drops results older than a week', () => {
    writeSearchCache('banana', [banana], 0);
    expect(readSearchCache('banana', 8 * DAY)).toBeNull();
    expect(Object.keys(localStorage)).toEqual([]);
  });

  it('ignores results cached by older versions under the bare query', () => {
    localStorage.setItem('banana', JSON.stringify([banana]));
    expect(readSearchCache('banana')).toBeNull();
  });
});

describe('removeLegacyStorage', () => {
  it('removes old search results and the popup flag, and keeps app data', () => {
    const kept = {
      calculator: '{}',
      recentSearches: '[]',
      lastFoodName: 'banana',
      lastFoodList: '[]',
      'persist:root': '{}',
      'search:v2:banana': '{}',
    };
    for (const [key, value] of Object.entries(kept)) {
      localStorage.setItem(key, value);
    }
    localStorage.setItem('banana', '[]');
    localStorage.setItem('chicken breast', '[]');
    localStorage.setItem('modal', 'true');

    removeLegacyStorage();

    expect(Object.keys(localStorage).sort()).toEqual(Object.keys(kept).sort());
  });
});
