import { createContext, useContext } from 'react';

export interface ToastOptions {
  message: string;
  /** Shows a button, such as "Undo", that runs `onAction`. */
  actionLabel?: string;
  onAction?: () => void;
}

export const ToastContext = createContext<(toast: ToastOptions) => void>(
  () => undefined,
);

/** Returns a function that shows a short message at the bottom of the page. */
export function useToast() {
  return useContext(ToastContext);
}
