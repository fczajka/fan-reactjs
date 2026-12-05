import { useState } from 'react';
import { BrowserRouter } from 'react-router';
import { Provider } from 'react-redux';
import IsOpenContext from '@IsOpen';
import { App } from '@ui';
import store from '@store';

function EntryPoint() {
  const IsOpen = useState(false);
  return (
    <Provider store={store}>
      <BrowserRouter>
        <IsOpenContext.Provider value={IsOpen}>
          <App />
        </IsOpenContext.Provider>
      </BrowserRouter>
    </Provider>
  );
}

export default EntryPoint;
