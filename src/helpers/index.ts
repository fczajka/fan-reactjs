import type { SetStateActionFoodsResponse, SetStateActionString } from '@types';
import type { FoodResponse } from '@interfaces';

export function validateInput(food: string) {
  return /^[A-Za-z\s]*$/.test(food);
}

/** The last submitted search, restored when the home page opens. */
export function readLastSearch(): { query: string; foods: FoodResponse[] } {
  const query = localStorage.getItem('lastFoodName') ?? '';
  const foodList = localStorage.getItem('lastFoodList');
  try {
    return {
      query,
      foods: foodList ? (JSON.parse(foodList) as FoodResponse[]) : [],
    };
  } catch {
    return { query, foods: [] };
  }
}

export function handleSetFoods(inputValue: string, food: FoodResponse[]) {
  localStorage.setItem('lastFoodName', inputValue);
  localStorage.setItem('lastFoodList', JSON.stringify(food));
}

export function handleClearInput(
  setFoods: SetStateActionFoodsResponse,
  setInputValue: SetStateActionString,
) {
  setFoods([]);
  setInputValue('');
  localStorage.setItem('lastFoodName', '');
  localStorage.setItem('lastFoodList', '');
}
