import { Link } from 'react-router';
import { m } from 'motion/react';
import type { ExpandableDetailsProps } from './interface';
import { Button } from '@ui';
import { ButtonTypes } from '@enums';
import { addFood } from '@storeSlices';
import { useAppDispatch } from '@storeHooks';
import { getNutrient, NUTRIENTS, nutrientAmounts } from '@nutrients';
import { getNutrientDisplayName } from './utils';

function ExpandableDetails({ id, food, isExpanded }: ExpandableDetailsProps) {
  const dispatch = useAppDispatch();

  const handleAddToCalculator = () => {
    dispatch(
      addFood({
        fdcId: food.fdcId,
        name: food.description,
        grams: 100,
        amounts: nutrientAmounts(food, 100),
      }),
    );
  };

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
      <ul className='grid grid-cols-2 gap-4 my-4'>
        {NUTRIENTS.map(({ id: nutrientId }) => getNutrient(food, nutrientId))
          .filter((nutrient) => nutrient !== undefined)
          .map((nutrient) => (
            <li
              key={nutrient.nutrientId}
              className='flex justify-between items-center'
            >
              <span>{getNutrientDisplayName(nutrient.nutrientName)}</span>
              <span>
                {nutrient.value} {nutrient.unitName.toLowerCase()}
              </span>
            </li>
          ))}
      </ul>
      <div className='flex justify-between'>
        <Link
          className='px-2 py-1 rounded-full bg-sky-bright lg:px-4 lg:py-2'
          to={`/food/${food.fdcId}`}
          state={food}
        >
          View Details
        </Link>
        <Button
          myStyle='px-2 py-1 bg-sky-bright lg:px-4 lg:py-2'
          callback={handleAddToCalculator}
          aria={`Add to calculator: 100 g of ${food.description}`}
          type={ButtonTypes.button}
        >
          Add to calculator
        </Button>
      </div>
    </m.div>
  );
}

export default ExpandableDetails;
