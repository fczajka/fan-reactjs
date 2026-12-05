import { useEffect, useRef } from 'react';
import TableHead from './TableHead';
import TableBody from './TableBody';
import type { CalculatorProps } from './interface';
import { useAppDispatch, useAppSelector } from '@storeHooks';
import { Button } from '@ui';
import { ButtonTypes } from '@enums';
import { MdOutlineClose } from 'react-icons/md';
import {
  clearFoods,
  restoreFoods,
  selectCalculatorFoods,
  selectCalculatorTotals,
} from '@storeSlices';
import { useToast } from '../../ui/toast/toastContext';
import { useCloseOutside } from '@useCloseOutside';

function Calculator({ close }: CalculatorProps) {
  const foods = useAppSelector(selectCalculatorFoods);
  const totals = useAppSelector(selectCalculatorTotals);
  const dispatch = useAppDispatch();
  const showToast = useToast();
  const ref = useRef<HTMLDivElement>(null);

  function clearAll() {
    const removed = foods.map((food, index) => ({ food, index }));
    dispatch(clearFoods());
    showToast({
      message: `Cleared ${removed.length} ${removed.length === 1 ? 'food' : 'foods'}`,
      actionLabel: 'Undo',
      onAction: () => dispatch(restoreFoods(removed)),
    });
  }

  useCloseOutside(ref, close);

  // Move focus into the dialog; Header returns it to its button on close.
  useEffect(() => {
    ref.current?.focus();
  }, []);

  return (
    <div
      ref={ref}
      role='dialog'
      aria-modal='true'
      aria-labelledby='calculator-title'
      tabIndex={-1}
      className='relative w-11/12 h-full max-h-256 flex flex-col p-4 pb-14.5 rounded-3xl bg-sunrise-soft outline-none sm:w-120 md:w-144 lg:w-192'
    >
      <div className='flex justify-between items-center'>
        <h2 id='calculator-title' className='text-lg md:text-xl lg:text-2xl'>
          Summed Nutrients
        </h2>
        <Button
          callback={close}
          aria='Close calculator'
          type={ButtonTypes.button}
          myStyle='rounded-full'
        >
          <MdOutlineClose
            aria-hidden='true'
            className='text-xl p-0.5 bg-slate-900 text-sunrise-pale rounded-full md:text-2xl lg:text-3xl lg:p-1'
          />
        </Button>
      </div>
      <div className='w-full h-full z-20 mt-4 flex flex-col min-h-0'>
        <TableHead grams={totals.grams} amounts={totals.amounts} />
        <h3 className='my-4 md:text-lg lg:text-xl'>Added foods</h3>
        <TableBody foods={foods} />
      </div>
      <div className='absolute bottom-0 left-0 w-full p-2 rounded-b-primary border-t-slate-900 border-t-2'>
        <Button
          callback={clearAll}
          aria='Clear all foods'
          type={ButtonTypes.button}
          disabled={foods.length === 0}
          myStyle='w-full text-xs text-slate-900 rounded-full bg-lavender-bright px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed md:text-sm lg:text-base'
        >
          Clear all foods
        </Button>
      </div>
    </div>
  );
}

export default Calculator;
