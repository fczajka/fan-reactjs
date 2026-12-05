import { Link } from 'react-router';
import { BsCalculator } from 'react-icons/bs';
import { RiArrowGoBackFill } from 'react-icons/ri';
import type { ButtonsProps } from './interface';
import { addToCalculatorText, goBackText } from './constants';
import { ButtonTypes } from '@enums';
import { Button } from '@ui';
import { displayFoodName } from '@helpers';
import { useAddToCalculator } from '../../../hooks/useAddToCalculator';

function Buttons({ food, grams }: ButtonsProps) {
  const addToCalculator = useAddToCalculator();

  return (
    <div className='flex justify-between gap-4 mt-6'>
      <Button
        callback={() => addToCalculator(food, grams)}
        aria={`${addToCalculatorText}: ${grams} g of ${displayFoodName(food.description)}`}
        disabled={grams <= 0}
        type={ButtonTypes.button}
        myStyle='basis-7/12 p-primary text-sm flex items-center justify-center gap-2 bg-lavender-light hover:bg-lavender-bright focus:bg-lavender-bright disabled:opacity-50 disabled:cursor-not-allowed sm:text-base'
      >
        <span>{addToCalculatorText}</span>
        <BsCalculator aria-hidden='true' />
      </Button>
      <Link
        to='/'
        className='basis-5/12 p-primary text-sm flex items-center justify-center gap-2 rounded-full bg-sunshine-light transition-all hover:bg-sunshine-bright focus:bg-sunshine-bright sm:text-base'
      >
        <span>{goBackText}</span>
        <RiArrowGoBackFill aria-hidden='true' />
      </Link>
    </div>
  );
}

export default Buttons;
