import {
  emptyAmounts,
  NUTRIENTS,
  type NutrientAmounts,
  type NutrientKey,
} from '@nutrients';
import type { CalculatorFood, CalculatorState } from './slices/calculator';
import { setItemMakingRoom } from '../helpers/searchCache';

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

function isAmounts(value: unknown): value is NutrientAmounts {
  return (
    typeof value === 'object' &&
    value !== null &&
    NUTRIENTS.every(
      ({ key }) => typeof (value as Record<string, unknown>)[key] === 'number',
    )
  );
}

/** Values for `grams` of a food, converted to values per 100 g. */
function toPer100g(amounts: NutrientAmounts, grams: number): NutrientAmounts {
  if (grams <= 0) return amounts;
  const per100g = emptyAmounts();
  for (const { key } of NUTRIENTS) per100g[key] = (amounts[key] * 100) / grams;
  return per100g;
}

/**
 * Reads one saved food. Accepts the current format (`per100g`) and the
 * previous one, which stored `amounts` for the food's grams.
 */
function readFood(value: unknown): CalculatorFood | null {
  if (typeof value !== 'object' || value === null) return null;
  const food = value as Record<string, unknown>;
  if (
    typeof food.id !== 'number' ||
    typeof food.name !== 'string' ||
    typeof food.grams !== 'number'
  ) {
    return null;
  }
  const fdcId = typeof food.fdcId === 'number' ? food.fdcId : null;
  const base = { id: food.id, fdcId, name: food.name, grams: food.grams };
  if (isAmounts(food.per100g)) return { ...base, per100g: food.per100g };
  if (isAmounts(food.amounts)) {
    return { ...base, per100g: toPer100g(food.amounts, food.grams) };
  }
  return null;
}

function readState(value: unknown): CalculatorState | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const state = value as Record<string, unknown>;
  if (typeof state.nextId !== 'number' || !Array.isArray(state.foods)) {
    return undefined;
  }
  const foods = state.foods.map(readFood);
  if (foods.some((food) => food === null)) return undefined;
  return { nextId: state.nextId, foods: foods as CalculatorFood[] };
}

/** Converts the redux-persist format (nutrients by position) to CalculatorState. */
export function migrateLegacyState(raw: string): CalculatorState {
  const root = JSON.parse(raw) as { foods?: string };
  const legacyFoods = JSON.parse(root.foods ?? '[]') as LegacyFood[];

  const foods = legacyFoods.map((legacy, index): CalculatorFood => {
    const amounts = emptyAmounts();
    let name = '';
    let grams = 0;
    for (const { name: field, value } of legacy.food) {
      if (field === 'Name') name = String(value);
      else if (field === 'Grams') grams = Number(value);
      else if (field in LEGACY_NUTRIENT_NAMES) {
        amounts[LEGACY_NUTRIENT_NAMES[field]] = Number(value);
      }
    }
    return {
      id: index,
      fdcId: null,
      name,
      grams,
      per100g: toPer100g(amounts, grams),
    };
  });

  return { nextId: foods.length, foods };
}

export function loadCalculatorState(
  storage: Storage = localStorage,
): CalculatorState | undefined {
  try {
    const saved = storage.getItem(STORAGE_KEY);
    if (saved) {
      const state = readState(JSON.parse(saved));
      if (state) return state;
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
  // Saved searches make room if storage is full; the calculator matters more.
  if (setItemMakingRoom(STORAGE_KEY, JSON.stringify(state), storage)) {
    storage.removeItem(LEGACY_STORAGE_KEY);
  }
}
