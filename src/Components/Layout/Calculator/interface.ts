import type { CalculatorFood } from '@storeSlices';
import type { NutrientAmounts } from '@nutrients';

export interface CalculatorProps {
  close: () => void;
}

export interface TableHeadProps {
  grams: number;
  amounts: NutrientAmounts;
}

export interface TableBodyProps {
  foods: CalculatorFood[];
}
