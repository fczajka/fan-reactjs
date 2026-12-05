import { emptyAmounts, NUTRIENTS, type NutrientKey } from '@nutrients';
import type { CalculatorFood, CalculatorState } from './slices/calculator';

export const STORAGE_KEY = 'calculator';
/** Where redux-persist kept the calculator before this format existed. */
export const LEGACY_STORAGE_KEY = 'persist:root';

const LEGACY_NUTRIENT_NAMES: Record<string, NutrientKey> = {
  Energy: 'energy',
  Carbohydrate: 'carbohydrate',
  'of which sugars': 'sugars',
  Protein: 'protein',
  Fat: 'fat',
  Fiber: 'fiber',
};

interface LegacyFood {
  food: { name: string; value: string | number }[];
}

function isCalculatorFood(value: unknown): value is CalculatorFood {
  if (typeof value !== 'object' || value === null) return false;
  const food = value as Partial<CalculatorFood>;
  return (
    typeof food.id === 'number' &&
    typeof food.name === 'string' &&
    typeof food.grams === 'number' &&
    typeof food.amounts === 'object' &&
    NUTRIENTS.every(({ key }) => typeof food.amounts?.[key] === 'number')
  );
}

function isCalculatorState(value: unknown): value is CalculatorState {
  if (typeof value !== 'object' || value === null) return false;
  const state = value as Partial<CalculatorState>;
  return (
    typeof state.nextId === 'number' &&
    Array.isArray(state.foods) &&
    state.foods.every(isCalculatorFood)
  );
}

/** Converts the redux-persist format (nutrients by position) to CalculatorState. */
export function migrateLegacyState(raw: string): CalculatorState {
  const root = JSON.parse(raw) as { foods?: string };
  const legacyFoods = JSON.parse(root.foods ?? '[]') as LegacyFood[];

  const foods = legacyFoods.map((legacy, index): CalculatorFood => {
    const food: CalculatorFood = {
      id: index,
      fdcId: null,
      name: '',
      grams: 0,
      amounts: emptyAmounts(),
    };
    for (const { name, value } of legacy.food) {
      if (name === 'Name') food.name = String(value);
      else if (name === 'Grams') food.grams = Number(value);
      else if (name in LEGACY_NUTRIENT_NAMES) {
        food.amounts[LEGACY_NUTRIENT_NAMES[name]] = Number(value);
      }
    }
    return food;
  });

  return { nextId: foods.length, foods };
}

export function loadCalculatorState(
  storage: Storage = localStorage,
): CalculatorState | undefined {
  try {
    const saved = storage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed: unknown = JSON.parse(saved);
      if (isCalculatorState(parsed)) return parsed;
    }
    const legacy = storage.getItem(LEGACY_STORAGE_KEY);
    if (legacy) return migrateLegacyState(legacy);
  } catch {
    // Unreadable data: start with an empty calculator.
  }
  return undefined;
}

export function saveCalculatorState(
  state: CalculatorState,
  storage: Storage = localStorage,
) {
  storage.setItem(STORAGE_KEY, JSON.stringify(state));
  storage.removeItem(LEGACY_STORAGE_KEY);
}
