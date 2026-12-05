import { screen, waitFor, within } from '@testing-library/react';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { mockApi, renderApp } from './test/renderApp';
import { banana, bananaChips, makeFood, requestUrl } from './test/fixtures';

async function expectNoA11yViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    // jsdom does not lay out or paint, so contrast can't be measured here.
    rules: { 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

async function searchFor(
  user: ReturnType<typeof renderApp>['user'],
  query: string,
) {
  await user.type(screen.getByLabelText('Food Name'), query);
  await user.click(screen.getByRole('button', { name: 'Check' }));
}

describe('search', () => {
  it('shows results with nutrients and the calculator adds them up', async () => {
    mockApi({ searches: { banana: [banana, bananaChips] } });
    const { user, store } = renderApp();

    await searchFor(user, 'banana');
    expect(
      await screen.findByRole('heading', { name: 'Banana, raw' }),
    ).toBeInTheDocument();

    const toggle = screen.getByRole('button', {
      name: 'Show Banana, raw nutrients',
    });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(toggle).toHaveAccessibleName('Hide Banana, raw nutrients');

    await user.click(
      screen.getByRole('button', {
        name: 'Add to calculator: 100 g of Banana, raw',
      }),
    );
    expect(store.getState().calculator.foods).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: 'Open calculator' }));
    const dialog = await screen.findByRole('dialog', {
      name: 'Summed Nutrients',
    });
    expect(dialog).toHaveFocus();
    expect(within(dialog).getAllByText('97 kcal')).toHaveLength(2);
    await expectNoA11yViolations(document.body);

    await user.click(
      within(dialog).getByRole('button', {
        name: 'Remove Banana, raw from calculator',
      }),
    );
    expect(within(dialog).getByText(/No foods added yet/)).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(
      screen.getByRole('button', { name: 'Open calculator' }),
    ).toHaveFocus();
  });

  it('explains when nothing matches', async () => {
    mockApi({ searches: {} });
    const { user } = renderApp();

    await searchFor(user, 'qxzqxz');

    expect(await screen.findByRole('alert')).toHaveTextContent('No food found');
  });

  it('validates the input before searching', async () => {
    const fetchMock = mockApi({});
    const { user } = renderApp();

    await searchFor(user, 'ab');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Enter at least 3 characters',
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('has no accessibility violations with results open', async () => {
    mockApi({ searches: { banana: [banana, bananaChips] } });
    const { user, container } = renderApp();

    await searchFor(user, 'banana');
    await user.click(
      await screen.findByRole('button', { name: 'Show Banana, raw nutrients' }),
    );
    await expectNoA11yViolations(container);
  });
});

describe('details page', () => {
  it('opens from the results without another request', async () => {
    const fetchMock = mockApi({ searches: { banana: [banana] } });
    const { user } = renderApp();

    await searchFor(user, 'banana');
    await user.click(
      await screen.findByRole('button', { name: 'Show Banana, raw nutrients' }),
    );
    await user.click(screen.getByRole('link', { name: 'View Details' }));

    expect(
      await screen.findByRole('heading', { name: 'Banana, raw', level: 2 }),
    ).toBeInTheDocument();
    expect(
      fetchMock.mock.calls.some(([url]) =>
        requestUrl(url).includes('/api/food'),
      ),
    ).toBe(false);
  });

  it('loads a shared link by food id and scales by grams', async () => {
    const fetchMock = mockApi({ foods: [banana] });
    const { user, store, container } = renderApp('/food/2709224');

    expect(
      await screen.findByRole('heading', { name: 'Banana, raw', level: 2 }),
    ).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/food?id=2709224',
      expect.anything(),
    );
    const energyRow = screen.getByRole('row', { name: /Energy/ });
    expect(energyRow).toHaveTextContent('97');

    await user.click(
      screen.getByRole('button', { name: 'Change grams by 100' }),
    );
    await user.click(
      screen.getByRole('button', { name: 'Increase grams by 100' }),
    );
    expect(screen.getByRole('status')).toHaveTextContent('200');
    expect(energyRow).toHaveTextContent('194');

    await user.click(
      screen.getByRole('button', {
        name: 'Add to calculator: 200 g of Banana, raw',
      }),
    );
    expect(store.getState().calculator.foods[0]).toMatchObject({
      fdcId: 2709224,
      grams: 200,
    });
    await expectNoA11yViolations(container);
  });

  it('shows "Food not found" for an unknown id', async () => {
    mockApi({ foods: [] });
    renderApp('/food/99999999');
    expect(
      await screen.findByRole('heading', { name: 'Food not found' }),
    ).toBeInTheDocument();
  });

  it('shows "Food not found" for an id that is not a number', async () => {
    const fetchMock = mockApi({});
    renderApp('/food/abc');
    expect(
      await screen.findByRole('heading', { name: 'Food not found' }),
    ).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('shows a fallback instead of a blank page when rendering fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const broken = { ...makeFood(1, 'Broken'), foodNutrients: undefined };
    mockApi({ foods: [broken as never] });
    renderApp('/food/1');

    expect(
      await screen.findByRole('heading', { name: 'Something went wrong' }),
    ).toBeInTheDocument();
  });
});

describe('routing', () => {
  it('shows "Page not found" for unknown addresses', () => {
    renderApp('/some/random/page');
    expect(
      screen.getByRole('heading', { name: 'Page not found' }),
    ).toBeInTheDocument();
  });

  it('sends the old /details address to the start page', () => {
    renderApp('/details');
    expect(screen.getByLabelText('Food Name')).toBeInTheDocument();
  });
});

describe('data source popup', () => {
  it('shows on a first visit, takes focus and is remembered once closed', async () => {
    const { user } = renderApp('/', { showInfoModal: true });

    const dialog = screen.getByRole('dialog', { name: 'Data source' });
    const close = within(dialog).getByRole('button', { name: 'Close modal' });
    expect(close).toHaveFocus();
    expect(
      screen.getByRole('main', { hidden: true }).parentElement,
    ).toHaveAttribute('inert');

    await user.click(close);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(localStorage.getItem('modal')).toBe('true');
  });
});
