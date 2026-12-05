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
