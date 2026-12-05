import type { FoodResponse } from '@interfaces';
import type { NutrientAmounts } from '@nutrients';

export interface ButtonsProps {
  food: FoodResponse;
  grams: number;
  amounts: NutrientAmounts;
}

export interface GramsControlsProps {
  inputValue: number;
  setGrams: (inputValue: number) => void;
}

export interface TableProps {
  grams: number;
  amounts: NutrientAmounts;
}
