import { lazy, Suspense, useContext } from 'react';
import IsOpenContext from '@IsOpen';

// Loaded the first time the calculator opens.
const Calculator = lazy(() => import('./Calculator'));

function WrapperCalculator() {
  const [IsOpen, SetIsOpen] = useContext(IsOpenContext);

  if (!IsOpen) return null;
  return (
    <div className='fixed top-0 left-0 w-full h-full flex justify-center items-center py-12 z-20 bg-neutral-900/70 touch-none'>
      <Suspense fallback={null}>
        <Calculator close={() => SetIsOpen(false)} />
      </Suspense>
    </div>
  );
}

export default WrapperCalculator;
