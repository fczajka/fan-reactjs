import { FaHamburger } from 'react-icons/fa';
import { useContext, useEffect, useRef } from 'react';
import { appName } from './constants';
import { ButtonTypes } from '@enums';
import IsOpenContext from '@IsOpen';
import { Button } from '@ui';

function Header() {
  const [IsOpen, SetIsOpen] = useContext(IsOpenContext);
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
        aria='Open calculator'
        aria-haspopup='dialog'
        type={ButtonTypes.button}
        myStyle='p-3 text-sm bg-lavender-light hover:bg-lavender-bright focus:bg-lavender-bright sm:text-base lg:absolute lg:right-12 lg:p-primary lg:bg-sky-light lg:focus:bg-sky-bright lg:hover:bg-sky-bright'
      >
        <span className='hidden lg:inline'>Open calculator</span>
        <FaHamburger aria-hidden='true' className='lg:hidden' />
      </Button>
    </header>
  );
}

export default Header;
