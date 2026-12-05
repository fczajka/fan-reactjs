import type { JSX } from 'react';

/** Response of the /api/search proxy (see api/search.ts). */
export interface FoodSearchResponse {
  foods: FoodResponse[];
}

export interface FoodResponse {
  fdcId: number;
  description: string;
  foodNutrients: FoodNutrient[];
}

export interface FoodNutrient {
  nutrientId: number;
  nutrientName: string;
  unitName: string;
  value: number;
}

export interface FoodInfo {
  id: number;
  food: {
    name: string;
    value: string | number;
    unit?: string;
  }[];
}

export interface InitialState {
  id: number;
  name: string;
  nutrients: {
    name: string;
    value: string | number;
    unit?: string;
  }[];
  foods: FoodInfo[];
}

export interface JSXChild {
  children: JSX.Element;
}
