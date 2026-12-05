import { useEffect, useMemo, useState } from 'react';
import type { Status } from '@types';
import type { FoodResponse, FoodSearchResponse } from '@interfaces';
import { validateInput } from '@helpers';

interface FoodListState {
  food: FoodResponse[];
  status: Status;
  errorMessage: string;
}

interface FetchedFoods {
  query: string;
  foods: FoodResponse[];
  errorMessage: string;
}

/** Delay between the last keystroke and the search request. */
export const SEARCH_DEBOUNCE_MS = 300;

const NO_FOODS: FoodResponse[] = [];

function getValidationError(food: string) {
  if (!validateInput(food)) return 'Only letters and spaces are allowed';
  if (food.length < 3) return 'Enter at least 3 characters';
  return null;
}

function readCachedFoods(food: string) {
  const foodFromStorage = localStorage.getItem(food);
  return foodFromStorage
    ? (JSON.parse(foodFromStorage) as FoodResponse[])
    : null;
}

const GENERIC_ERROR = 'Something went wrong';

class SearchError extends Error {}

async function fetchFoods(food: string, signal: AbortSignal) {
  const query = encodeURIComponent(food.trim().toLowerCase());
  const response = await fetch(`/api/search?query=${query}`, { signal });
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as {
      error?: string;
    };
    throw new SearchError(body.error ?? GENERIC_ERROR);
  }
  const data = (await response.json()) as FoodSearchResponse;
  return data.foods;
}

function toState(foods: FoodResponse[], errorMessage = ''): FoodListState {
  if (errorMessage) return { food: NO_FOODS, status: 'error', errorMessage };
  if (foods.length === 0) {
    return { food: NO_FOODS, status: 'error', errorMessage: 'No food found' };
  }
  return { food: foods, status: 'loaded', errorMessage: '' };
}

export default function useFoodList(food: string) {
  const validationError = getValidationError(food);
  const cachedFoods = useMemo(
    () => (validationError ? null : readCachedFoods(food)),
    [food, validationError],
  );
  const [fetched, setFetched] = useState<FetchedFoods | null>(null);
  const shouldFetch = !validationError && !cachedFoods;

  useEffect(() => {
    if (!shouldFetch) return undefined;

    const controller = new AbortController();
    // Wait until typing pauses, so "chicken breast" is one request, not twelve.
    const timer = setTimeout(() => {
      fetchFoods(food, controller.signal).then(
        (foods) => {
          localStorage.setItem(food, JSON.stringify(foods));
          if (!controller.signal.aborted) {
            setFetched({ query: food, foods, errorMessage: '' });
          }
        },
        (error: unknown) => {
          if (!controller.signal.aborted) {
            setFetched({
              query: food,
              foods: NO_FOODS,
              errorMessage:
                error instanceof SearchError ? error.message : GENERIC_ERROR,
            });
          }
        },
      );
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [food, shouldFetch]);

  let state: FoodListState;
  if (validationError) {
    state = { food: NO_FOODS, status: 'error', errorMessage: validationError };
  } else if (cachedFoods) {
    state = toState(cachedFoods);
  } else if (fetched?.query === food) {
    state = toState(fetched.foods, fetched.errorMessage);
  } else {
    state = { food: NO_FOODS, status: 'loading', errorMessage: '' };
  }

  return [{ ...state, isLoading: state.status === 'loading' }];
}
