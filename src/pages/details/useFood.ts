import { useEffect, useState } from 'react';
import type { FoodResponse } from '@interfaces';
import { DATA_VERSION } from '@helpers';

type FoodState =
  | { status: 'loading' }
  | { status: 'loaded'; food: FoodResponse }
  | { status: 'not-found' }
  | { status: 'error'; message: string };

interface FetchedFood {
  id: number;
  state: FoodState;
}

async function fetchFood(id: number, signal: AbortSignal): Promise<FoodState> {
  const response = await fetch(`/api/food?id=${id}&v=${DATA_VERSION}`, {
    signal,
  });
  if (response.status === 404) return { status: 'not-found' };
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as {
      error?: string;
    };
    return { status: 'error', message: body.error ?? 'Something went wrong' };
  }
  const data = (await response.json()) as { food: FoodResponse };
  return { status: 'loaded', food: data.food };
}

/**
 * The food with the given FoodData Central id. Uses `knownFood` when the page
 * was opened from the results list, and loads it from /api/food otherwise
 * (shared links, bookmarks, a new tab).
 */
export default function useFood(
  id: number | null,
  knownFood: FoodResponse | null,
): FoodState {
  const [fetched, setFetched] = useState<FetchedFood | null>(null);
  // Foods from results cached by older versions have no portions: load
  // those fresh so the page can offer household measures.
  const known =
    knownFood !== null &&
    knownFood.fdcId === id &&
    knownFood.portions !== undefined;
  const shouldFetch = id !== null && !known;

  useEffect(() => {
    if (!shouldFetch) return undefined;

    const controller = new AbortController();
    fetchFood(id, controller.signal).then(
      (state) => {
        if (!controller.signal.aborted) setFetched({ id, state });
      },
      () => {
        if (!controller.signal.aborted) {
          setFetched({
            id,
            state: { status: 'error', message: 'Something went wrong' },
          });
        }
      },
    );
    return () => controller.abort();
  }, [id, shouldFetch]);

  if (id === null) return { status: 'not-found' };
  if (known) return { status: 'loaded', food: knownFood };
  if (fetched?.id === id) return fetched.state;
  return { status: 'loading' };
}
