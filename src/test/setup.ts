import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { MotionGlobalConfig } from 'motion/react';
import { afterEach } from 'vitest';

// Run animations instantly so tests don't wait for them.
MotionGlobalConfig.skipAnimations = true;

// The API tests run in Node, without a DOM.
const isBrowser = typeof window !== 'undefined';

if (isBrowser) {
  // jsdom has no matchMedia; motion's useReducedMotion needs it.
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }) satisfies MediaQueryList;
}

afterEach(() => {
  if (!isBrowser) return;
  cleanup();
  localStorage.clear();
});
