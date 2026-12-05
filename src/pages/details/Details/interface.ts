import type { FoodResponse, Portion } from '@interfaces';
import type { NutrientAmounts } from '@nutrients';

export interface ButtonsProps {
  food: FoodResponse;
  grams: number;
}

export interface AmountControlsProps {
  grams: number;
  setGrams: (grams: number) => void;
  portions: Portion[];
}

export interface TableProps {
  grams: number;
  amounts: NutrientAmounts;
}
