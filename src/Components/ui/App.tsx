import { Routes, Route, useLocation } from 'react-router';
import { AnimatePresence } from 'motion/react';
import Layout from '../Layout';
import Details from '@details';
import Home from '@home';

function App() {
  const location = useLocation();
  return (
    <Layout>
      <AnimatePresence mode='wait'>
        <Routes key={location.pathname} location={location}>
          <Route path='/details' element={<Details />} />
          <Route path='/' element={<Home />} />
        </Routes>
      </AnimatePresence>
    </Layout>
  );
}

export default App;
