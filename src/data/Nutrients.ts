import type { FoodResponse } from './Interfaces';

export type NutrientKey =
  'energy' | 'carbohydrate' | 'sugars' | 'protein' | 'fat' | 'fiber';

export type NutrientAmounts = Record<NutrientKey, number>;

interface NutrientDefinition {
  key: NutrientKey;
  /** FoodData Central nutrient ID. */
  id: number;
  label: string;
  unit: 'kcal' | 'g';
}

/** The nutrients the app shows, in display order. Values are per 100 g. */
export const NUTRIENTS: readonly NutrientDefinition[] = [
  { key: 'energy', id: 1008, label: 'Energy', unit: 'kcal' },
  { key: 'carbohydrate', id: 1005, label: 'Carbohydrate', unit: 'g' },
  { key: 'sugars', id: 2000, label: 'of which sugars', unit: 'g' },
  { key: 'protein', id: 1003, label: 'Protein', unit: 'g' },
  { key: 'fat', id: 1004, label: 'Fat', unit: 'g' },
  { key: 'fiber', id: 1079, label: 'Fiber', unit: 'g' },
];

export function getNutrient(food: FoodResponse, nutrientId: number) {
  return food.foodNutrients.find(
    (nutrient) => nutrient.nutrientId === nutrientId,
  );
}

export function emptyAmounts(): NutrientAmounts {
  return {
    energy: 0,
    carbohydrate: 0,
    sugars: 0,
    protein: 0,
    fat: 0,
    fiber: 0,
  };
}

/** Nutrient amounts in the given grams of a food. Missing nutrients count as 0. */
export function nutrientAmounts(
  food: FoodResponse,
  grams: number,
): NutrientAmounts {
  const amounts = emptyAmounts();
  for (const { key, id } of NUTRIENTS) {
    amounts[key] = ((getNutrient(food, id)?.value ?? 0) * grams) / 100;
  }
  return amounts;
}

export function sumAmounts(list: NutrientAmounts[]): NutrientAmounts {
  const total = emptyAmounts();
  for (const amounts of list) {
    for (const { key } of NUTRIENTS) total[key] += amounts[key];
  }
  return total;
}

/** Per-100 g values scaled to the given grams. */
export function scaleAmounts(
  per100g: NutrientAmounts,
  grams: number,
): NutrientAmounts {
  const amounts = emptyAmounts();
  for (const { key } of NUTRIENTS) amounts[key] = (per100g[key] * grams) / 100;
  return amounts;
}

/** Share of energy from protein, carbohydrate and fat (4, 4 and 9 kcal/g). */
export function energySplit(amounts: NutrientAmounts) {
  const protein = amounts.protein * 4;
  const carbohydrate = amounts.carbohydrate * 4;
  const fat = amounts.fat * 9;
  const total = protein + carbohydrate + fat;
  if (total === 0) return null;
  return {
    protein: protein / total,
    carbohydrate: carbohydrate / total,
    fat: fat / total,
  };
}

/** Energy as whole kcal, everything else in grams with two decimals. */
export function formatAmount(key: NutrientKey, value: number) {
  return key === 'energy' ? Math.round(value).toString() : value.toFixed(2);
}
