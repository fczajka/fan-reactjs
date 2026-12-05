import type { SetStateActionFoodsResponse, SetStateActionString } from '@types';
import type { FoodResponse } from '@interfaces';

export { displayFoodName } from './foodName';
export {
  readSearchCache,
  removeLegacyStorage,
  writeSearchCache,
} from './searchCache';

export function validateInput(food: string) {
  return /^[A-Za-z\s]*$/.test(food);
}

/** The last submitted search, restored when the home page opens. */
export function readLastSearch(): { query: string; foods: FoodResponse[] } {
  const query = localStorage.getItem('lastFoodName') ?? '';
  const foodList = localStorage.getItem('lastFoodList');
  try {
    return {
      query,
      foods: foodList ? (JSON.parse(foodList) as FoodResponse[]) : [],
    };
  } catch {
    return { query, foods: [] };
  }
}

export function handleSetFoods(inputValue: string, food: FoodResponse[]) {
  localStorage.setItem('lastFoodName', inputValue);
  localStorage.setItem('lastFoodList', JSON.stringify(food));
}

export function handleClearInput(
  setFoods: SetStateActionFoodsResponse,
  setInputValue: SetStateActionString,
) {
  setFoods([]);
  setInputValue('');
  localStorage.setItem('lastFoodName', '');
  localStorage.setItem('lastFoodList', '');
}

const RECENT_SEARCHES_KEY = 'recentSearches';
const MAX_RECENT_SEARCHES = 5;

export function readRecentSearches(): string[] {
  try {
    const saved: unknown = JSON.parse(
      localStorage.getItem(RECENT_SEARCHES_KEY) ?? '[]',
    );
    return Array.isArray(saved)
      ? saved.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

/** The query first, without duplicates (ignoring case), at most five. */
export function addRecentSearch(recent: string[], query: string) {
  const trimmed = query.trim();
  return [
    trimmed,
    ...recent.filter((item) => item.toLowerCase() !== trimmed.toLowerCase()),
  ].slice(0, MAX_RECENT_SEARCHES);
}

export function saveRecentSearches(recent: string[]) {
  localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(recent));
}
