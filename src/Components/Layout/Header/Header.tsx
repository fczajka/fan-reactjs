import { BsCalculator } from 'react-icons/bs';
import { useContext, useEffect, useRef } from 'react';
import { appName } from './constants';
import { ButtonTypes } from '@enums';
import IsOpenContext from '@IsOpen';
import { Button } from '@ui';
import { useAppSelector } from '@storeHooks';
import { selectCalculatorCount } from '@storeSlices';

function Header() {
  const [IsOpen, SetIsOpen] = useContext(IsOpenContext);
  const count = useAppSelector(selectCalculatorCount);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(IsOpen);

  // Give focus back to this button when the calculator closes.
  useEffect(() => {
    if (wasOpen.current && !IsOpen) buttonRef.current?.focus();
    wasOpen.current = IsOpen;
  }, [IsOpen]);

  return (
    <header className='fixed bottom-0 w-full h-16 flex justify-around items-center bg-sunrise-soft shadow-custom z-10 lg:h-20 lg:shadow-none lg:justify-center lg:static'>
      <h1 className='font-secondary text-lg sm:text-2xl lg:text-3xl'>
        {appName}
      </h1>
      <Button
        ref={buttonRef}
        callback={() => SetIsOpen(!IsOpen)}
        aria-haspopup='dialog'
        type={ButtonTypes.button}
        myStyle='relative flex items-center gap-2 p-3 text-sm bg-lavender-light hover:bg-lavender-bright focus:bg-lavender-bright sm:text-base lg:absolute lg:right-12 lg:p-primary lg:bg-sky-light lg:focus:bg-sky-bright lg:hover:bg-sky-bright'
      >
        <BsCalculator aria-hidden='true' className='text-lg' />
        <span className='sr-only lg:not-sr-only'>Calculator</span>
        {count > 0 && (
          <span className='absolute -top-1 -right-1 min-w-5 h-5 px-1 flex items-center justify-center rounded-full bg-slate-900 text-sunrise-pale text-xs'>
            <span aria-hidden='true'>{count}</span>
            <span className='sr-only'>
              , {count} {count === 1 ? 'food' : 'foods'}
            </span>
          </span>
        )}
      </Button>
    </header>
  );
}

export default Header;
