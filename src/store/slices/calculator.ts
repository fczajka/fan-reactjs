import {
  createSelector,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import { scaleAmounts, sumAmounts, type NutrientAmounts } from '@nutrients';

export const MAX_GRAMS = 5000;

export interface CalculatorFood {
  id: number;
  /** null for foods migrated from the oldest storage format. */
  fdcId: number | null;
  name: string;
  grams: number;
  /** Nutrient values per 100 g, so the amount can be changed later. */
  per100g: NutrientAmounts;
}

export interface CalculatorState {
  nextId: number;
  foods: CalculatorFood[];
}

export const initialCalculatorState: CalculatorState = {
  nextId: 0,
  foods: [],
};

function clampGrams(grams: number) {
  if (!Number.isFinite(grams)) return 0;
  return Math.min(Math.max(grams, 0), MAX_GRAMS);
}

const calculator = createSlice({
  name: 'calculator',
  initialState: initialCalculatorState,
  reducers: {
    addFood(state, action: PayloadAction<Omit<CalculatorFood, 'id'>>) {
      state.foods.push({
        ...action.payload,
        grams: clampGrams(action.payload.grams),
        id: state.nextId,
      });
      state.nextId++;
    },
    removeFood(state, action: PayloadAction<number>) {
      state.foods = state.foods.filter((food) => food.id !== action.payload);
    },
    setFoodGrams(state, action: PayloadAction<{ id: number; grams: number }>) {
      const food = state.foods.find(({ id }) => id === action.payload.id);
      if (food) food.grams = clampGrams(action.payload.grams);
    },
    clearFoods(state) {
      state.foods = [];
    },
    /** Puts back foods taken out by removeFood or clearFoods (undo). */
    restoreFoods(
      state,
      action: PayloadAction<{ food: CalculatorFood; index: number }[]>,
    ) {
      for (const { food, index } of action.payload) {
        if (state.foods.some(({ id }) => id === food.id)) continue;
        state.foods.splice(Math.min(index, state.foods.length), 0, food);
      }
    },
  },
});

export const { addFood, removeFood, setFoodGrams, clearFoods, restoreFoods } =
  calculator.actions;
export default calculator.reducer;

interface StateWithCalculator {
  calculator: CalculatorState;
}

export const selectCalculatorFoods = (state: StateWithCalculator) =>
  state.calculator.foods;

export const selectCalculatorCount = (state: StateWithCalculator) =>
  state.calculator.foods.length;

export function foodAmounts(food: CalculatorFood): NutrientAmounts {
  return scaleAmounts(food.per100g, food.grams);
}

/** Totals are derived from the food list, so they can never drift. */
export const selectCalculatorTotals = createSelector(
  [selectCalculatorFoods],
  (foods) => ({
    grams: foods.reduce((sum, food) => sum + food.grams, 0),
    amounts: sumAmounts(foods.map(foodAmounts)),
  }),
);
