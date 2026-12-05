import type { TableBodyProps } from './interface';
import { useAppDispatch } from '@storeHooks';
import { removeFood } from '@storeSlices';
import { Button } from '@ui';
import { ButtonTypes } from '@enums';
import { MdOutlineClose } from 'react-icons/md';
import { formatAmount, NUTRIENTS } from '@nutrients';

function TableBody({ foods }: TableBodyProps) {
  const dispatch = useAppDispatch();

  if (foods.length === 0) {
    return (
      <p className='text-sm text-slate-700 lg:text-base'>
        No foods added yet. Use “Add to calculator” on a food.
      </p>
    );
  }

  return (
    <ul className='w-full flex flex-col flex-1 gap-4 pb-2 overflow-y-scroll overflow-hidden'>
      {foods.map((food) => (
        <li
          className='grid grid-cols-2 gap-4 bg-sky-pale rounded-primary p-4'
          key={food.id}
        >
          <div className='col-span-2 flex justify-between items-center gap-0.5 lg:gap-4'>
            <h4 className='text-sm lg:text-lg'>{food.name}</h4>
            <Button
              callback={() => dispatch(removeFood(food.id))}
              aria={`Remove ${food.name} from calculator`}
              type={ButtonTypes.button}
              myStyle='rounded-full'
            >
              <MdOutlineClose
                aria-hidden='true'
                className='text-lg p-0.5 bg-slate-900 text-sunrise-pale rounded-full lg:text-2xl lg:p-1'
              />
            </Button>
          </div>
          {NUTRIENTS.map(({ key, label, unit }) => (
            <div
              key={key}
              className='flex justify-between items-center text-xs lg:text-base'
            >
              <span>{label}</span>
              <span>
                {formatAmount(key, food.amounts[key])} {unit}
              </span>
            </div>
          ))}
          <div className='col-span-2 flex justify-between items-center text-xs lg:text-base'>
            <span>Grams</span>
            <span>{food.grams.toFixed(2)} g</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default TableBody;
