import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import useFoodList, { SEARCH_DEBOUNCE_MS } from './useFoodList';
import { DATA_VERSION } from '@helpers';
import { banana, jsonResponse } from '../../../test/fixtures';

const fetchMock = vi.fn<typeof fetch>();

function renderSearch(initial: string) {
  return renderHook(({ query }) => useFoodList(query)[0], {
    initialProps: { query: initial },
  });
}

/** Lets the debounce timer fire and the fetch promise settle. */
async function settle(ms = SEARCH_DEBOUNCE_MS) {
  await act(() => vi.advanceTimersByTimeAsync(ms));
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('fetch', fetchMock);
  fetchMock.mockReset();
  fetchMock.mockImplementation(() =>
    Promise.resolve(jsonResponse({ foods: [banana] })),
  );
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useFoodList', () => {
  it('sends one request after typing pauses', async () => {
    const { result, rerender } = renderSearch('ban');
    rerender({ query: 'bana' });
    rerender({ query: 'banan' });
    rerender({ query: 'banana' });

    expect(result.current.status).toBe('loading');
    await settle(SEARCH_DEBOUNCE_MS - 1);
    expect(fetchMock).not.toHaveBeenCalled();

    await settle(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe(
      `/api/search?query=banana&v=${DATA_VERSION}`,
    );
    expect(result.current).toMatchObject({
      status: 'loaded',
      isLoading: false,
      food: [banana],
    });
  });

  it('caches results and answers repeated queries without a request', async () => {
    const first = renderSearch('banana');
    await settle();
    first.unmount();

    const { result } = renderSearch('banana');
    expect(result.current.status).toBe('loaded');
    await settle();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['ba', 'Enter at least 3 characters'],
    ['banana1', 'Only letters and spaces are allowed'],
  ])('rejects %j without a request', async (query, message) => {
    const { result } = renderSearch(query);
    expect(result.current).toMatchObject({
      status: 'error',
      errorMessage: message,
    });
    await settle();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reports "No food found" for an empty result', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ foods: [] }));
    const { result } = renderSearch('qxzqxz');
    await settle();
    expect(result.current).toMatchObject({
      status: 'error',
      errorMessage: 'No food found',
    });
  });

  it('shows the error message from the API', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ error: 'FoodData Central rate limit reached' }, 502),
    );
    const { result } = renderSearch('banana');
    await settle();
    expect(result.current).toMatchObject({
      status: 'error',
      errorMessage: 'FoodData Central rate limit reached',
    });
  });

  it('shows a generic message when the network fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    const { result } = renderSearch('banana');
    await settle();
    expect(result.current.errorMessage).toBe('Something went wrong');
  });
});
