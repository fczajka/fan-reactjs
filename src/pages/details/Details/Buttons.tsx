import { Link } from 'react-router';
import { BsCalculator } from 'react-icons/bs';
import { RiArrowGoBackFill } from 'react-icons/ri';
import type { ButtonsProps } from './interface';
import { addToCalculatorText, goBackText } from './constants';
import { ButtonTypes } from '@enums';
import { Button } from '@ui';
import { useAppDispatch } from '@storeHooks';
import { addFood } from '@storeSlices';

function Buttons({ food, grams, amounts }: ButtonsProps) {
  const dispatch = useAppDispatch();

  return (
    <div className='flex justify-between mt-4'>
      <Button
        callback={() =>
          dispatch(
            addFood({
              fdcId: food.fdcId,
              name: food.description,
              grams,
              amounts,
            }),
          )
        }
        aria={`Add to calculator: ${grams} g of ${food.description}`}
        type={ButtonTypes.button}
        myStyle='basis-7/12 p-primary text-sm flex items-center justify-center bg-lavender-light hover:bg-lavender-bright focus:bg-lavender-bright sm:text-base'
      >
        <span className='mx-1'>{addToCalculatorText}</span>
        <BsCalculator aria-hidden='true' />
      </Button>
      <Link
        to='/'
        className='basis-4/12 p-primary text-sm flex items-center justify-center rounded-full bg-sunshine-light transition-all hover:bg-sunshine-bright focus:bg-sunshine-bright sm:text-base'
      >
        <span className='mx-1'>{goBackText}</span>
        <RiArrowGoBackFill aria-hidden='true' />
      </Link>
    </div>
  );
}

export default Buttons;
