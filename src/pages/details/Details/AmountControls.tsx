import { useState } from 'react';
import type { AmountControlsProps } from './interface';
import { MAX_GRAMS } from '@storeSlices';

function formatGrams(grams: number) {
  return Number.isInteger(grams) ? String(grams) : grams.toFixed(1);
}

function AmountControls({ grams, setGrams, portions }: AmountControlsProps) {
  // The field keeps its own text, so it can be empty while typing.
  const [text, setText] = useState(String(grams));
  const choices = [{ label: '100 g', grams: 100 }, ...portions];

  function choose(value: number) {
    setGrams(value);
    setText(formatGrams(value));
  }

  return (
    <fieldset className='mt-4'>
      <legend className='text-base font-bold mb-2 lg:text-lg'>Amount</legend>
      <label className='flex items-center gap-2'>
        <input
          type='number'
          inputMode='decimal'
          min={0}
          max={MAX_GRAMS}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            const value = event.target.valueAsNumber;
            if (!Number.isNaN(value) && value >= 0 && value <= MAX_GRAMS) {
              setGrams(value);
            }
          }}
          className='w-28 p-primary rounded-primary bg-sky-light text-right hover:bg-sky-bright focus:bg-sky-bright'
        />
        grams
      </label>
      <div
        role='group'
        aria-label='Common amounts'
        className='mt-3 flex flex-wrap gap-2'
      >
        {choices.map((choice) => (
          <button
            key={choice.label}
            type='button'
            aria-pressed={grams === choice.grams}
            onClick={() => choose(choice.grams)}
            className={`px-3 py-1 rounded-full text-sm cursor-pointer ${
              grams === choice.grams
                ? 'bg-sky-bright'
                : 'bg-sky-light hover:bg-sky-bright'
            }`}
          >
            {choice.label === '100 g'
              ? choice.label
              : `${choice.label} (${formatGrams(choice.grams)} g)`}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default AmountControls;
