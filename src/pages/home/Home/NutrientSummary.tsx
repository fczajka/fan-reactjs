import type { FoodResponse } from '@interfaces';
import { formatAmount, nutrientAmounts } from '@nutrients';

/** One line with the numbers people compare first, per 100 g. */
function NutrientSummary({ food }: { food: FoodResponse }) {
  const amounts = nutrientAmounts(food, 100);
  return (
    <p className='text-xs text-slate-700 sm:text-sm'>
      <span className='font-bold text-slate-900'>
        {formatAmount('energy', amounts.energy)} kcal
      </span>{' '}
      · Protein {formatAmount('protein', amounts.protein)} g · Carbs{' '}
      {formatAmount('carbohydrate', amounts.carbohydrate)} g · Fat{' '}
      {formatAmount('fat', amounts.fat)} g
      <span className='sr-only'> per 100 grams</span>
    </p>
  );
}

export default NutrientSummary;
