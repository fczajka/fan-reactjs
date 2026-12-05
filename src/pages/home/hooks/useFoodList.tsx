import { useEffect, useMemo, useState } from 'react';
import type { Status } from '@types';
import type { FoodResponse, InitialFoodResponse } from '@interfaces';
import { API_KEY, API_URL } from './constants';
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

async function fetchFoods(food: string, signal: AbortSignal) {
  const response = await fetch(
    `${API_URL}/fdc/v1/foods/search?query=${food}&dataType=Survey%20%28FNDDS%29&pageSize=10&pageNumber=1&sortBy=dataType.keyword&api_key=${API_KEY}`,
    { signal },
  );
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  const data = (await response.json()) as InitialFoodResponse;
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
    fetchFoods(food, controller.signal).then(
      (foods) => {
        localStorage.setItem(food, JSON.stringify(foods));
        if (!controller.signal.aborted) {
          setFetched({ query: food, foods, errorMessage: '' });
        }
      },
      () => {
        if (!controller.signal.aborted) {
          setFetched({
            query: food,
            foods: NO_FOODS,
            errorMessage: 'Something went wrong',
          });
        }
      },
    );

    return () => controller.abort();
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
