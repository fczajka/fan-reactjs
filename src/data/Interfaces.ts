/** Response of the /api/search proxy (see api/search.ts). */
export interface FoodSearchResponse {
  foods: FoodResponse[];
}

/** A household measure, such as "1 cup" = 245 g. */
export interface Portion {
  label: string;
  grams: number;
}

export interface FoodResponse {
  fdcId: number;
  description: string;
  foodNutrients: FoodNutrient[];
  /** Missing in results cached before portions were added. */
  portions?: Portion[];
}

export interface FoodNutrient {
  nutrientId: number;
  nutrientName: string;
  unitName: string;
  value: number;
}
