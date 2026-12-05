import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router';
import { AnimatePresence, LazyMotion } from 'motion/react';
import Layout from '../Layout';
import Home from '@home';
import ErrorBoundary from './ErrorBoundary';
import Loader from './Loader';
import NotFound from './NotFound';

const Details = lazy(() => import('@details'));
const loadMotionFeatures = () =>
  import('./motionFeatures').then((module) => module.default);

function App() {
  const location = useLocation();
  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <Layout>
        <ErrorBoundary key={location.pathname}>
          <Suspense fallback={<Loader />}>
            <AnimatePresence mode='wait'>
              <Routes key={location.pathname} location={location}>
                <Route path='/' element={<Home />} />
                <Route path='/food/:fdcId' element={<Details />} />
                {/* Old links had no food id, so they cannot be restored. */}
                <Route path='/details' element={<Navigate to='/' replace />} />
                <Route path='*' element={<NotFound />} />
              </Routes>
            </AnimatePresence>
          </Suspense>
        </ErrorBoundary>
      </Layout>
    </LazyMotion>
  );
}

export default App;
