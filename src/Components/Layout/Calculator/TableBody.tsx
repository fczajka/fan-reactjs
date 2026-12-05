import type { TableBodyProps } from './interface';
import { useAppDispatch } from '@storeHooks';
import {
  foodAmounts,
  MAX_GRAMS,
  removeFood,
  restoreFoods,
  setFoodGrams,
} from '@storeSlices';
import { Button } from '@ui';
import { ButtonTypes } from '@enums';
import { MdOutlineClose } from 'react-icons/md';
import { formatAmount } from '@nutrients';
import { displayFoodName } from '@helpers';
import { useToast } from '../../ui/toast/toastContext';

function TableBody({ foods }: TableBodyProps) {
  const dispatch = useAppDispatch();
  const showToast = useToast();

  if (foods.length === 0) {
    return (
      <p className='text-sm text-slate-700 lg:text-base'>
        No foods added yet. Use “Add to calculator” on a food.
      </p>
    );
  }

  return (
    <ul className='w-full flex flex-col flex-1 gap-2 pb-2 overflow-y-auto'>
      {foods.map((food, index) => {
        const name = displayFoodName(food.name);
        const amounts = foodAmounts(food);
        return (
          <li className='bg-sky-pale rounded-primary px-4 py-2' key={food.id}>
            <div className='flex justify-between items-center gap-2'>
              <h4 className='text-sm lg:text-base'>{name}</h4>
              <Button
                callback={() => {
                  dispatch(removeFood(food.id));
                  showToast({
                    message: `Removed ${name}`,
                    actionLabel: 'Undo',
                    onAction: () => dispatch(restoreFoods([{ food, index }])),
                  });
                }}
                aria={`Remove ${name} from calculator`}
                type={ButtonTypes.button}
                myStyle='rounded-full shrink-0'
              >
                <MdOutlineClose
                  aria-hidden='true'
                  className='text-lg p-0.5 bg-slate-900 text-sunrise-pale rounded-full lg:text-2xl lg:p-1'
                />
              </Button>
            </div>
            <div className='mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs lg:text-sm'>
              <label className='flex items-center gap-1'>
                <input
                  type='number'
                  min={0}
                  max={MAX_GRAMS}
                  defaultValue={food.grams}
                  aria-label={`Grams of ${name}`}
                  className='w-16 px-2 py-0.5 rounded-md bg-sunrise-soft text-right'
                  onChange={(event) => {
                    const grams = event.target.valueAsNumber;
                    if (!Number.isNaN(grams)) {
                      dispatch(setFoodGrams({ id: food.id, grams }));
                    }
                  }}
                />
                g
              </label>
              <span>
                {formatAmount('energy', amounts.energy)} kcal · Protein{' '}
                {formatAmount('protein', amounts.protein)} g · Carbs{' '}
                {formatAmount('carbohydrate', amounts.carbohydrate)} g · Fat{' '}
                {formatAmount('fat', amounts.fat)} g
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default TableBody;
