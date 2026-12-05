import { useContext, type ReactNode } from 'react';
import IsOpenContext from '@IsOpen';
import ToastProvider from '../ui/toast/ToastProvider';
import WrapperCalculator from './Calculator';
import Header from './Header/Header';
import Footer from './Footer';

function Layout({ children }: { children: ReactNode }) {
  const [isCalculatorOpen] = useContext(IsOpenContext);

  return (
    <ToastProvider>
      <div className='w-full min-h-screen font-primary text-slate-900 flex flex-col items-center bg-sunrise-soft'>
        {/* The page behind the open calculator can't be focused or clicked. */}
        <div
          inert={isCalculatorOpen}
          className='w-full min-h-screen flex flex-col items-center'
        >
          <Header />
          <main className='w-full mt-4 p-4 sm:p-0 sm:w-110 lg:w-128'>
            {children}
          </main>
          <Footer />
        </div>
        <WrapperCalculator />
      </div>
    </ToastProvider>
  );
}

export default Layout;
