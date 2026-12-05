import {
  createSelector,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import { sumAmounts, type NutrientAmounts } from '@nutrients';

export interface CalculatorFood {
  id: number;
  /** null for foods migrated from the old storage format. */
  fdcId: number | null;
  name: string;
  grams: number;
  /** Nutrient amounts in `grams` of this food. */
  amounts: NutrientAmounts;
}

export interface CalculatorState {
  nextId: number;
  foods: CalculatorFood[];
}

export const initialCalculatorState: CalculatorState = {
  nextId: 0,
  foods: [],
};

const calculator = createSlice({
  name: 'calculator',
  initialState: initialCalculatorState,
  reducers: {
    addFood(state, action: PayloadAction<Omit<CalculatorFood, 'id'>>) {
      state.foods.push({ ...action.payload, id: state.nextId });
      state.nextId++;
    },
    removeFood(state, action: PayloadAction<number>) {
      state.foods = state.foods.filter((food) => food.id !== action.payload);
    },
    clearFoods(state) {
      state.foods = [];
    },
  },
});

export const { addFood, removeFood, clearFoods } = calculator.actions;
export default calculator.reducer;

interface StateWithCalculator {
  calculator: CalculatorState;
}

export const selectCalculatorFoods = (state: StateWithCalculator) =>
  state.calculator.foods;

/** Totals are derived from the food list, so they can never drift. */
export const selectCalculatorTotals = createSelector(
  [selectCalculatorFoods],
  (foods) => ({
    grams: foods.reduce((sum, food) => sum + food.grams, 0),
    amounts: sumAmounts(foods.map((food) => food.amounts)),
  }),
);
