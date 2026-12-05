import { useState } from 'react';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { Provider } from 'react-redux';
import { vi } from 'vitest';
import IsOpenContext from '@IsOpen';
import { App } from '@ui';
import { setupStore, type AppStore } from '@store';
import type { FoodResponse } from '@interfaces';
import { jsonResponse, requestUrl } from './fixtures';

function TestEntryPoint() {
  const isOpen = useState(false);
  return (
    <IsOpenContext.Provider value={isOpen}>
      <App />
    </IsOpenContext.Provider>
  );
}

interface RenderAppOptions {
  store?: AppStore;
  /** Show the "data source" popup, as on a first visit. */
  showInfoModal?: boolean;
}

export function renderApp(
  path = '/',
  { store = setupStore(), showInfoModal = false }: RenderAppOptions = {},
) {
  if (!showInfoModal) localStorage.setItem('modal', 'true');
  const user = userEvent.setup();
  const view = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <TestEntryPoint />
      </MemoryRouter>
    </Provider>,
  );
  return { ...view, store, user };
}

/** A fake /api: search results by query, and single foods by id. */
export function mockApi({
  searches = {},
  foods = [],
}: {
  searches?: Record<string, FoodResponse[]>;
  foods?: FoodResponse[];
}) {
  const fetchMock = vi.fn<typeof fetch>((input) => {
    const url = new URL(requestUrl(input), 'http://localhost');
    if (url.pathname === '/api/search') {
      const query = url.searchParams.get('query') ?? '';
      return Promise.resolve(jsonResponse({ foods: searches[query] ?? [] }));
    }
    if (url.pathname === '/api/food') {
      const food = foods.find(
        (candidate) => String(candidate.fdcId) === url.searchParams.get('id'),
      );
      return Promise.resolve(
        food
          ? jsonResponse({ food })
          : jsonResponse({ error: 'Food not found' }, 404),
      );
    }
    return Promise.reject(new Error(`Unexpected request: ${url.href}`));
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}
