import { Link } from 'react-router';
import { m } from 'motion/react';
import type { ExpandableDetailsProps } from './interface';
import { Button } from '@ui';
import { ButtonTypes } from '@enums';
import { formatAmount, NUTRIENTS, nutrientAmounts } from '@nutrients';
import { displayFoodName } from '@helpers';
import { useAddToCalculator } from '../../../hooks/useAddToCalculator';

function ExpandableDetails({ id, food, isExpanded }: ExpandableDetailsProps) {
  const addToCalculator = useAddToCalculator();
  const amounts = nutrientAmounts(food, 100);
  const name = displayFoodName(food.description);

  return (
    <m.div
      id={id}
      initial={false}
      animate={{ height: isExpanded ? 'auto' : 0 }}
      transition={{ duration: 0.3 }}
      // Collapsed content stays out of the tab order and the accessibility tree.
      inert={!isExpanded}
      className='text-xs sm:text-sm lg:text-base overflow-hidden'
    >
      <h3 className='mt-3 mb-1 font-bold'>Per 100 g</h3>
      <dl className='grid grid-cols-2 gap-x-4 gap-y-1 mb-4'>
        {NUTRIENTS.map(({ key, label, unit }) => (
          <div key={key} className='flex justify-between items-center'>
            <dt>{label}</dt>
            <dd>
              {formatAmount(key, amounts[key])} {unit}
            </dd>
          </div>
        ))}
      </dl>
      <div className='flex justify-between'>
        <Link
          className='px-2 py-1 rounded-full bg-sky-bright lg:px-4 lg:py-2'
          to={`/food/${food.fdcId}`}
          state={food}
        >
          View details
        </Link>
        <Button
          myStyle='px-2 py-1 bg-sky-bright lg:px-4 lg:py-2'
          callback={() => addToCalculator(food, 100)}
          aria={`Add to calculator: 100 g of ${name}`}
          type={ButtonTypes.button}
        >
          Add to calculator
        </Button>
      </div>
    </m.div>
  );
}

export default ExpandableDetails;
