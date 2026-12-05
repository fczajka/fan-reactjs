import { combineReducers, configureStore } from '@reduxjs/toolkit';
import calculatorReducer from './slices/calculator';
import { loadCalculatorState, saveCalculatorState } from './persistence';

const rootReducer = combineReducers({ calculator: calculatorReducer });

export type RootState = ReturnType<typeof rootReducer>;

export function setupStore(preloadedState?: Partial<RootState>) {
  return configureStore({ reducer: rootReducer, preloadedState });
}

export type AppStore = ReturnType<typeof setupStore>;
export type AppDispatch = AppStore['dispatch'];

/** Saves the calculator to localStorage whenever it changes. */
export function persistCalculator(store: AppStore, storage?: Storage) {
  let saved = store.getState().calculator;
  // Write once right away so data migrated from the old format is kept.
  saveCalculatorState(saved, storage);
  return store.subscribe(() => {
    const current = store.getState().calculator;
    if (current === saved) return;
    saved = current;
    saveCalculatorState(current, storage);
  });
}

const calculator = loadCalculatorState();
const store = setupStore(calculator ? { calculator } : undefined);
persistCalculator(store);

export default store;
