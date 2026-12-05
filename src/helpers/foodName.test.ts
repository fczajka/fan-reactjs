import { describe, expect, it } from 'vitest';
import { displayFoodName } from './foodName';

describe('displayFoodName', () => {
  it.each([
    ['Yogurt, NFS', 'Yogurt (unspecified)'],
    ['Cheese, Mozzarella, NFS', 'Cheese, Mozzarella (unspecified)'],
    ['Yogurt, NS as to type of milk, plain', 'Yogurt, any type of milk, plain'],
    ['Coffee, NS as to brewed or instant', 'Coffee, brewed or instant'],
    [
      'Bread, reduced calorie and/or high fiber, white or NFS',
      'Bread, reduced calorie and/or high fiber, white or unspecified',
    ],
    ['Banana, raw', 'Banana, raw'],
  ])('%j -> %j', (description, expected) => {
    expect(displayFoodName(description)).toBe(expected);
  });
});
