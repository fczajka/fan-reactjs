import { useContext, useState, type ReactNode } from 'react';
import IsOpenContext from '@IsOpen';
import WrapperCalculator from './Calculator';
import Header from './Header/Header';
import WrapperModal from './Modal';

const MODAL_STORAGE_KEY = 'modal';

function Layout({ children }: { children: ReactNode }) {
  const [isCalculatorOpen] = useContext(IsOpenContext);
  const [showModal, setShowModal] = useState(
    () => localStorage.getItem(MODAL_STORAGE_KEY) !== 'true',
  );

  return (
    <div className='w-full min-h-screen font-primary text-slate-900 flex flex-col items-center bg-sunrise-soft'>
      {/* The page behind an open dialog can't be focused or clicked. */}
      <div
        inert={isCalculatorOpen || showModal}
        className='w-full flex flex-col items-center'
      >
        <Header />
        <main className='w-full mt-4 p-4 sm:p-0 sm:w-110 lg:w-128'>
          {children}
        </main>
      </div>
      {showModal && (
        <WrapperModal
          onClose={(remember) => {
            if (remember) localStorage.setItem(MODAL_STORAGE_KEY, 'true');
            setShowModal(false);
          }}
        />
      )}
      <WrapperCalculator />
    </div>
  );
}

export default Layout;
