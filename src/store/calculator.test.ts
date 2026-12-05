import { describe, expect, it } from 'vitest';
import { nutrientAmounts } from '@nutrients';
import {
  addFood,
  clearFoods,
  foodAmounts,
  MAX_GRAMS,
  removeFood,
  restoreFoods,
  selectCalculatorTotals,
  setFoodGrams,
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
  per100g: nutrientAmounts(banana, 100),
};
const chipsEntry = {
  fdcId: bananaChips.fdcId,
  name: bananaChips.description,
  grams: 50,
  per100g: nutrientAmounts(bananaChips, 100),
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

  it('changes the grams of a food, and the totals follow', () => {
    const store = setupStore();
    store.dispatch(addFood(bananaEntry));
    store.dispatch(setFoodGrams({ id: 0, grams: 250 }));

    const food = store.getState().calculator.foods[0];
    expect(food.grams).toBe(250);
    expect(foodAmounts(food).energy).toBeCloseTo(242.5);
    expect(selectCalculatorTotals(store.getState()).grams).toBe(250);
  });

  it('keeps grams between 0 and the maximum', () => {
    const store = setupStore();
    store.dispatch(addFood(bananaEntry));
    store.dispatch(setFoodGrams({ id: 0, grams: -5 }));
    expect(store.getState().calculator.foods[0].grams).toBe(0);
    store.dispatch(setFoodGrams({ id: 0, grams: 999999 }));
    expect(store.getState().calculator.foods[0].grams).toBe(MAX_GRAMS);
  });

  it('removes one food and can put it back where it was', () => {
    const store = setupStore();
    store.dispatch(addFood(bananaEntry));
    store.dispatch(addFood(chipsEntry));
    const removed = store.getState().calculator.foods[0];

    store.dispatch(removeFood(0));
    expect(store.getState().calculator.foods.map((f) => f.name)).toEqual([
      'Banana chips',
    ]);
    expect(selectCalculatorTotals(store.getState()).amounts.energy).toBe(259.5);

    store.dispatch(restoreFoods([{ food: removed, index: 0 }]));
    expect(store.getState().calculator.foods.map((f) => f.name)).toEqual([
      'Banana, raw',
      'Banana chips',
    ]);
  });

  it('clears all foods and can restore them', () => {
    const store = setupStore();
    store.dispatch(addFood(bananaEntry));
    store.dispatch(addFood(chipsEntry));
    const before = store.getState().calculator.foods;

    store.dispatch(clearFoods());
    expect(store.getState().calculator.foods).toEqual([]);

    store.dispatch(
      restoreFoods(before.map((food, index) => ({ food, index }))),
    );
    expect(store.getState().calculator.foods).toEqual(before);
  });

  it('keeps ids unique after clearing', () => {
    const store = setupStore();
    store.dispatch(addFood(bananaEntry));
    store.dispatch(clearFoods());
    store.dispatch(addFood(bananaEntry));

    expect(store.getState().calculator.foods).toHaveLength(1);
    expect(store.getState().calculator.foods[0].id).toBe(1);
  });
});

describe('calculator persistence', () => {
  it('saves changes and loads them back', () => {
    const store = setupStore();
    persistCalculator(store);
    store.dispatch(addFood(bananaEntry));

    expect(loadCalculatorState()).toEqual(store.getState().calculator);
  });

  it('reads the previous format, which stored amounts for the grams', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        nextId: 1,
        foods: [
          {
            id: 0,
            fdcId: banana.fdcId,
            name: 'Banana, raw',
            grams: 200,
            amounts: nutrientAmounts(banana, 200),
          },
        ],
      }),
    );

    const loaded = loadCalculatorState();
    expect(loaded?.foods[0].grams).toBe(200);
    expect(loaded?.foods[0].per100g.energy).toBeCloseTo(97);
    expect(loaded?.foods[0].per100g.fiber).toBeCloseTo(1.7);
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
    expect(migrated?.foods).toHaveLength(1);
    expect(migrated?.foods[0]).toMatchObject({
      id: 0,
      fdcId: null,
      name: 'Banana, raw',
      grams: 200,
    });
    const per100g = migrated?.foods[0].per100g;
    const expected = nutrientAmounts(banana, 100);
    for (const key of Object.keys(expected) as (keyof typeof expected)[]) {
      expect(per100g?.[key]).toBeCloseTo(expected[key]);
    }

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
