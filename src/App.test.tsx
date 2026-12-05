import { screen, waitFor, within } from '@testing-library/react';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { DATA_VERSION } from '@helpers';
import { mockApi, renderApp } from './test/renderApp';
import { banana, bananaChips, makeFood, requestUrl } from './test/fixtures';

async function expectNoA11yViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    // jsdom does not lay out or paint, so contrast can't be measured here.
    rules: { 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

type User = ReturnType<typeof renderApp>['user'];

async function searchFor(user: User, query: string) {
  await user.type(screen.getByLabelText('Food Name'), query);
  await user.click(screen.getByRole('button', { name: 'Check' }));
}

function toast() {
  return screen
    .getAllByRole('status')
    .find((element) => element.hasAttribute('data-keep-dialog-open'))!;
}

function calculatorButton() {
  return screen.getByRole('button', { name: /^Calculator/ });
}

describe('start page', () => {
  it('explains the app and searches from an example', async () => {
    mockApi({ searches: { banana: [banana] } });
    const { user } = renderApp();

    expect(screen.getByText(/Look up the calories/)).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toHaveTextContent(
      'FoodData Central',
    );

    await user.click(screen.getByRole('button', { name: 'banana' }));

    expect(
      await screen.findByRole('heading', { name: 'Banana, raw' }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Food Name')).toHaveValue('banana');
  });

  it('remembers recent searches', async () => {
    mockApi({ searches: { banana: [banana] } });
    const { user } = renderApp();

    await searchFor(user, 'banana');
    await screen.findByRole('heading', { name: 'Banana, raw' });
    await user.click(screen.getByRole('button', { name: 'Clear' }));

    const recent = screen.getByRole('heading', { name: 'Recent searches' });
    expect(recent.parentElement).toHaveTextContent('banana');
    expect(JSON.parse(localStorage.getItem('recentSearches')!)).toEqual([
      'banana',
    ]);
  });
});

describe('search', () => {
  it('shows the key numbers in each result, with readable names', async () => {
    const yogurt = makeFood(1, 'Yogurt, NFS', { 1008: 94 });
    mockApi({ searches: { yogurt: [yogurt] } });
    const { user } = renderApp();

    await searchFor(user, 'yogurt');

    const heading = await screen.findByRole('heading', {
      name: 'Yogurt (unspecified)',
    });
    const row = heading.closest('li')!;
    expect(row).toHaveTextContent('94 kcal');
    expect(row).toHaveTextContent('Protein 0.74 g');
    expect(row).toHaveTextContent('per 100 grams');
  });

  it('adds to the calculator with a confirmation, a count and undo', async () => {
    mockApi({ searches: { banana: [banana, bananaChips] } });
    const { user, store } = renderApp();

    await searchFor(user, 'banana');
    const toggle = await screen.findByRole('button', {
      name: 'Show Banana, raw details',
    });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    const panel = document.getElementById(
      toggle.getAttribute('aria-controls')!,
    )!;
    expect(within(panel).getByText('Per 100 g')).toBeInTheDocument();
    expect(within(panel).getByText('Fat')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', {
        name: 'Add to calculator: 100 g of Banana, raw',
      }),
    );
    expect(store.getState().calculator.foods).toHaveLength(1);
    expect(toast()).toHaveTextContent('Added 100 g of Banana, raw');
    expect(calculatorButton()).toHaveAccessibleName('Calculator, 1 food');

    await user.click(within(toast()).getByRole('button', { name: 'Undo' }));
    expect(store.getState().calculator.foods).toHaveLength(0);
    expect(calculatorButton()).toHaveAccessibleName('Calculator');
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
      await screen.findByRole('button', { name: 'Show Banana, raw details' }),
    );
    await expectNoA11yViolations(container);
  });
});

describe('calculator', () => {
  async function openWithBanana() {
    mockApi({ searches: { banana: [banana] } });
    const view = renderApp();
    await searchFor(view.user, 'banana');
    await view.user.click(
      await screen.findByRole('button', { name: 'Show Banana, raw details' }),
    );
    await view.user.click(
      screen.getByRole('button', {
        name: 'Add to calculator: 100 g of Banana, raw',
      }),
    );
    await view.user.click(calculatorButton());
    const dialog = await screen.findByRole('dialog', {
      name: 'Summed Nutrients',
    });
    return { ...view, dialog };
  }

  it('sums foods, lets you change grams, and has no a11y violations', async () => {
    const { user, dialog, store } = await openWithBanana();

    expect(dialog).toHaveFocus();
    expect(within(dialog).getAllByText(/97 kcal/).length).toBeGreaterThan(0);

    const grams = within(dialog).getByRole('spinbutton', {
      name: 'Grams of Banana, raw',
    });
    await user.clear(grams);
    await user.type(grams, '200');
    expect(store.getState().calculator.foods[0].grams).toBe(200);
    expect(within(dialog).getByText('194 kcal')).toBeInTheDocument();
    expect(
      within(dialog).getByRole('img', { name: /^Energy from Protein/ }),
    ).toBeInTheDocument();

    await expectNoA11yViolations(document.body);
  });

  it('undoes removing a food without closing the dialog', async () => {
    const { user, dialog, store } = await openWithBanana();

    await user.click(
      within(dialog).getByRole('button', {
        name: 'Remove Banana, raw from calculator',
      }),
    );
    expect(within(dialog).getByText(/No foods added yet/)).toBeInTheDocument();

    await user.click(within(toast()).getByRole('button', { name: 'Undo' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(store.getState().calculator.foods).toHaveLength(1);
  });

  it('undoes clearing all foods', async () => {
    const { user, dialog, store } = await openWithBanana();

    await user.click(
      within(dialog).getByRole('button', { name: 'Clear all foods' }),
    );
    expect(store.getState().calculator.foods).toHaveLength(0);
    expect(toast()).toHaveTextContent('Cleared 1 food');

    await user.click(within(toast()).getByRole('button', { name: 'Undo' }));
    expect(store.getState().calculator.foods).toHaveLength(1);
  });

  it('closes with Escape and gives focus back to its button', async () => {
    const { user } = await openWithBanana();

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(calculatorButton()).toHaveFocus();
  });
});

describe('details page', () => {
  it('opens from the results without another request', async () => {
    const fetchMock = mockApi({ searches: { banana: [banana] } });
    const { user } = renderApp();

    await searchFor(user, 'banana');
    await user.click(
      await screen.findByRole('button', { name: 'Show Banana, raw details' }),
    );
    await user.click(screen.getByRole('link', { name: 'View details' }));

    expect(
      await screen.findByRole('heading', { name: 'Banana, raw', level: 2 }),
    ).toBeInTheDocument();
    expect(
      fetchMock.mock.calls.some(([url]) =>
        requestUrl(url).includes('/api/food'),
      ),
    ).toBe(false);
  });

  it('loads a shared link and scales by typed grams and portions', async () => {
    const fetchMock = mockApi({ foods: [banana] });
    const { user, store, container } = renderApp('/food/2709224');

    expect(
      await screen.findByRole('heading', { name: 'Banana, raw', level: 2 }),
    ).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      `/api/food?id=2709224&v=${DATA_VERSION}`,
      expect.anything(),
    );
    const energyRow = screen.getByRole('row', { name: /Energy/ });
    expect(energyRow).toHaveTextContent('97');

    const portion = screen.getByRole('button', { name: '1 banana (126 g)' });
    await user.click(portion);
    expect(portion).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('spinbutton')).toHaveValue(126);
    expect(energyRow).toHaveTextContent('122');

    const grams = screen.getByRole('spinbutton');
    await user.clear(grams);
    await user.type(grams, '200');
    expect(energyRow).toHaveTextContent('194');
    expect(portion).toHaveAttribute('aria-pressed', 'false');

    await user.click(
      screen.getByRole('button', {
        name: 'Add to calculator: 200 g of Banana, raw',
      }),
    );
    expect(store.getState().calculator.foods[0]).toMatchObject({
      fdcId: 2709224,
      grams: 200,
    });
    expect(toast()).toHaveTextContent('Added 200 g of Banana, raw');
    await expectNoA11yViolations(container);
  });

  it('loads portions for results cached by an older version', async () => {
    const oldBanana = { ...banana, portions: undefined };
    const fetchMock = mockApi({
      searches: { banana: [oldBanana] },
      foods: [banana],
    });
    const { user } = renderApp();

    await searchFor(user, 'banana');
    await user.click(
      await screen.findByRole('button', { name: 'Show Banana, raw details' }),
    );
    await user.click(screen.getByRole('link', { name: 'View details' }));

    expect(
      await screen.findByRole('button', { name: '1 banana (126 g)' }),
    ).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      `/api/food?id=2709224&v=${DATA_VERSION}`,
      expect.anything(),
    );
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
