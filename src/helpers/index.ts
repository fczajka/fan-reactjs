import type {
  SetStateActionBoolean,
  SetStateActionFoodsResponse,
  SetStateActionString,
} from '@types';
import type { FoodInfo, FoodResponse } from '@interfaces';
import type { RootState } from '@store';

/** FoodData Central nutrient IDs (values are per 100 g). */
export const NUTRIENT_IDS = {
  energy: 1008,
  carbohydrate: 1005,
  sugars: 2000,
  protein: 1003,
  fat: 1004,
  fiber: 1079,
} as const;

export function getNutrient(food: FoodResponse, nutrientId: number) {
  return food.foodNutrients.find(
    (nutrient) => nutrient.nutrientId === nutrientId,
  );
}

export function foodInfoFactory(
  storeData: RootState,
  data: FoodResponse,
  inputValue: number,
) {
  const amount = (nutrientId: number) =>
    ((getNutrient(data, nutrientId)?.value ?? 0) * inputValue) / 100;

  const foodInfo: FoodInfo = {
    id: storeData.sum.id,
    food: [
      { name: 'Name', value: data.description },
      {
        name: 'Energy',
        value: Number(amount(NUTRIENT_IDS.energy).toFixed(0)),
        unit: 'kcal',
      },
      {
        name: 'Carbohydrate',
        value: amount(NUTRIENT_IDS.carbohydrate).toFixed(2),
        unit: 'g',
      },
      {
        name: 'of which sugars',
        value: amount(NUTRIENT_IDS.sugars).toFixed(2),
        unit: 'g',
      },
      {
        name: 'Protein',
        value: amount(NUTRIENT_IDS.protein).toFixed(2),
        unit: 'g',
      },
      {
        name: 'Fat',
        value: amount(NUTRIENT_IDS.fat).toFixed(2),
        unit: 'g',
      },
      {
        name: 'Fiber',
        value: amount(NUTRIENT_IDS.fiber).toFixed(2),
        unit: 'g',
      },
      {
        name: 'Grams',
        value: inputValue.toFixed(2),
        unit: 'g',
      },
    ],
  };
  return foodInfo;
}

export function validateInput(food: string) {
  return /^[A-Za-z\s]*$/.test(food);
}

export function isLengthZero(foods: FoodResponse[]) {
  if (foods.length === 0) {
    return true;
  }
  return false;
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

export function handleModal(
  isModalClosed: string | null,
  setShowModal: SetStateActionBoolean,
) {
  if (isModalClosed) {
    const isModalClosedCleaned = JSON.parse(isModalClosed) as boolean;
    if (isModalClosedCleaned) {
      setShowModal(false);
    }
  } else {
    return;
  }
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
