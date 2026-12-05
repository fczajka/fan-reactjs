import { useState } from 'react';
import type { GramsControlsProps } from './interface';
import {
  changableValues,
  decreaseGransText,
  increaseGransText,
  setValueToChangeGramsText,
} from './constants';
import { ButtonTypes } from '@enums';
import type { ChangeValues } from '@types';
import { Button } from '@ui';

function GramsControls({ inputValue, setGrams }: GramsControlsProps) {
  const [changeValue, setChangeValue] = useState<ChangeValues>(1);

  return (
    <div>
      <h3 className='text-base text-center my-2 lg:text-lg'>Grams:</h3>
      <div className='flex justify-center items-center'>
        <Button
          callback={() => setGrams(inputValue - changeValue)}
          aria={`${decreaseGransText} by ${changeValue}`}
          type={ButtonTypes.button}
          myStyle='basis-12 h-10 bg-sky-light text-xl hover:bg-sky-bright focus:bg-sky-bright lg:w-12 lg:h-12 lg:text-2xl'
        >
          -
        </Button>
        <output aria-live='polite' className='basis-12 text-center'>
          {inputValue}
        </output>
        <Button
          callback={() => setGrams(inputValue + changeValue)}
          aria={`${increaseGransText} by ${changeValue}`}
          type={ButtonTypes.button}
          myStyle='basis-12 h-10 bg-sky-light text-xl hover:bg-sky-bright focus:bg-sky-bright lg:w-12 lg:h-12 lg:text-2xl'
        >
          +
        </Button>
      </div>
      <h3 className='text-base text-center my-2 lg:text-lg'>
        {setValueToChangeGramsText}
      </h3>
      <ul className='flex justify-between items-center'>
        {changableValues.map((value: ChangeValues) => (
          <li key={value}>
            <Button
              callback={() => setChangeValue(value)}
              aria={`Change grams by ${value}`}
              aria-pressed={changeValue === value}
              type={ButtonTypes.button}
              myStyle={`w-10 h-10 text-sm bg-sky-light hover:bg-sky-bright focus:bg-sky-bright sm:text-base lg:w-12 lg:h-12 lg:text-lg ${
                changeValue === value ? 'bg-sky-bright' : ''
              }`}
            >
              {value}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default GramsControls;
