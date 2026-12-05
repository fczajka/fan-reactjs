import { describe, expect, it } from 'vitest';
import {
  emptyAmounts,
  formatAmount,
  getNutrient,
  nutrientAmounts,
  sumAmounts,
} from './Nutrients';
import { banana, makeFood } from '../test/fixtures';

describe('nutrientAmounts', () => {
  it('scales per-100 g values to the given grams', () => {
    expect(nutrientAmounts(banana, 200)).toEqual({
      energy: 194,
      carbohydrate: 45.42,
      sugars: 31.6,
      protein: 1.48,
      fat: 0.56,
      fiber: 3.4,
    });
  });

  it('finds nutrients by id, whatever their order in the response', () => {
    const shuffled = {
      ...banana,
      foodNutrients: [...banana.foodNutrients].reverse(),
    };
    expect(nutrientAmounts(shuffled, 100)).toEqual(
      nutrientAmounts(banana, 100),
    );
  });

  it('counts a missing nutrient as 0', () => {
    const noFiber = {
      ...banana,
      foodNutrients: banana.foodNutrients.filter((n) => n.nutrientId !== 1079),
    };
    expect(getNutrient(noFiber, 1079)).toBeUndefined();
    expect(nutrientAmounts(noFiber, 100).fiber).toBe(0);
  });
});

describe('sumAmounts', () => {
  it('adds amounts per nutrient', () => {
    const apple = makeFood(1, 'Apple', { 1008: 61, 1079: 2.1 });
    const total = sumAmounts([
      nutrientAmounts(banana, 100),
      nutrientAmounts(apple, 100),
    ]);
    expect(total.energy).toBe(158);
    expect(total.fiber).toBeCloseTo(3.8);
  });

  it('is all zeros for an empty list', () => {
    expect(sumAmounts([])).toEqual(emptyAmounts());
  });
});

describe('formatAmount', () => {
  it('rounds energy to whole kcal and grams to two decimals', () => {
    expect(formatAmount('energy', 96.6)).toBe('97');
    expect(formatAmount('protein', 0.7)).toBe('0.70');
  });
});
