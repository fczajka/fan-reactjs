import { useCallback } from 'react';
import type { FoodResponse } from '@interfaces';
import { nutrientAmounts } from '@nutrients';
import { displayFoodName } from '@helpers';
import { useAppDispatch, useAppSelector } from '@storeHooks';
import { addFood, removeFood } from '@storeSlices';
import { useToast } from '../Components/ui/toast/toastContext';

/** Adds grams of a food to the calculator and confirms it, with Undo. */
export function useAddToCalculator() {
  const dispatch = useAppDispatch();
  const nextId = useAppSelector((state) => state.calculator.nextId);
  const showToast = useToast();

  return useCallback(
    (food: FoodResponse, grams: number) => {
      // addFood gives the new food the current nextId.
      const id = nextId;
      dispatch(
        addFood({
          fdcId: food.fdcId,
          name: food.description,
          grams,
          per100g: nutrientAmounts(food, 100),
        }),
      );
      showToast({
        message: `Added ${grams} g of ${displayFoodName(food.description)}`,
        actionLabel: 'Undo',
        onAction: () => dispatch(removeFood(id)),
      });
    },
    [dispatch, nextId, showToast],
  );
}
