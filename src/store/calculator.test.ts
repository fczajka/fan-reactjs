import { describe, expect, it } from 'vitest';
import { nutrientAmounts } from '@nutrients';
import {
  addFood,
  clearFoods,
  removeFood,
  selectCalculatorTotals,
} from './slices/calculator';
import {
  LEGACY_STORAGE_KEY,
  loadCalculatorState,
  migrateLegacyState,
  STORAGE_KEY,
} from './persistence';
import { persistCalculator, setupStore } from './store';
import { banana, bananaChips } from '../test/fixtures';

const bananaEntry = {
  fdcId: banana.fdcId,
  name: banana.description,
  grams: 100,
  amounts: nutrientAmounts(banana, 100),
};
const chipsEntry = {
  fdcId: bananaChips.fdcId,
  name: bananaChips.description,
  grams: 50,
  amounts: nutrientAmounts(bananaChips, 50),
};

describe('calculator slice', () => {
  it('adds foods with unique ids and sums them', () => {
    const store = setupStore();
    store.dispatch(addFood(bananaEntry));
    store.dispatch(addFood(chipsEntry));

    const { foods } = store.getState().calculator;
    expect(foods.map((food) => food.id)).toEqual([0, 1]);

    const totals = selectCalculatorTotals(store.getState());
    expect(totals.grams).toBe(150);
    expect(totals.amounts.energy).toBeCloseTo(97 + 259.5);
  });

  it('removes one food, and the totals follow', () => {
    const store = setupStore();
    store.dispatch(addFood(bananaEntry));
    store.dispatch(addFood(chipsEntry));
    store.dispatch(removeFood(0));

    expect(store.getState().calculator.foods.map((f) => f.name)).toEqual([
      'Banana chips',
    ]);
    expect(selectCalculatorTotals(store.getState()).amounts.energy).toBe(259.5);
  });

  it('keeps ids unique after removing and clearing', () => {
    const store = setupStore();
    store.dispatch(addFood(bananaEntry));
    store.dispatch(clearFoods());
    store.dispatch(addFood(bananaEntry));

    expect(store.getState().calculator.foods).toHaveLength(1);
    expect(store.getState().calculator.foods[0].id).toBe(1);
    expect(selectCalculatorTotals(store.getState()).grams).toBe(100);
  });
});

describe('calculator persistence', () => {
  it('saves changes and loads them back', () => {
    const store = setupStore();
    persistCalculator(store);
    store.dispatch(addFood(bananaEntry));

    expect(loadCalculatorState()).toEqual(store.getState().calculator);
  });

  it('ignores saved data in an unknown shape', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ foods: 'nope' }));
    expect(loadCalculatorState()).toBeUndefined();

    localStorage.setItem(STORAGE_KEY, '{not json');
    expect(loadCalculatorState()).toBeUndefined();
  });

  it('migrates the old redux-persist format and removes it', () => {
    const legacyFood = {
      id: 0,
      food: [
        { name: 'Name', value: 'Banana, raw' },
        { name: 'Energy', value: 194, unit: 'kcal' },
        { name: 'Carbohydrate', value: '45.42', unit: 'g' },
        { name: 'of which sugars', value: '31.60', unit: 'g' },
        { name: 'Protein', value: '1.48', unit: 'g' },
        { name: 'Fat', value: '0.56', unit: 'g' },
        { name: 'Fiber', value: '3.40', unit: 'g' },
        { name: 'Grams', value: '200.00', unit: 'g' },
      ],
    };
    localStorage.setItem(
      LEGACY_STORAGE_KEY,
      JSON.stringify({
        id: '1',
        foods: JSON.stringify([legacyFood]),
        _persist: '{"version":1}',
      }),
    );

    const migrated = loadCalculatorState();
    expect(migrated).toEqual({
      nextId: 1,
      foods: [
        {
          id: 0,
          fdcId: null,
          name: 'Banana, raw',
          grams: 200,
          amounts: nutrientAmounts(banana, 200),
        },
      ],
    });

    persistCalculator(setupStore({ calculator: migrated }));
    expect(localStorage.getItem(LEGACY_STORAGE_KEY)).toBeNull();
    expect(loadCalculatorState()).toEqual(migrated);
  });

  it('treats an empty legacy food list as an empty calculator', () => {
    expect(migrateLegacyState(JSON.stringify({ foods: '[]' }))).toEqual({
      nextId: 0,
      foods: [],
    });
  });
});
