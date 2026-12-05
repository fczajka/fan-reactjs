import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { ToastContext, type ToastOptions } from './toastContext';

export const TOAST_DURATION_MS = 8000;

interface ShownToast extends ToastOptions {
  id: number;
}

function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ShownToast | null>(null);

  const show = useCallback((options: ToastOptions) => {
    setToast((previous) => ({ ...options, id: (previous?.id ?? 0) + 1 }));
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext.Provider value={show}>
      {children}
      {/* Always rendered, so screen readers announce new messages. */}
      <div
        role='status'
        aria-live='polite'
        data-keep-dialog-open
        className='fixed z-40 left-1/2 -translate-x-1/2 top-4 w-max max-w-[90vw]'
      >
        {toast && (
          <div
            key={toast.id}
            className='flex items-center gap-4 px-4 py-2 rounded-full bg-slate-900 text-sunrise-pale text-sm shadow-lg animate-fade-in sm:text-base'
          >
            <span>{toast.message}</span>
            {toast.onAction && (
              <button
                type='button'
                className='font-bold underline cursor-pointer'
                onClick={() => {
                  toast.onAction?.();
                  setToast(null);
                }}
              >
                {toast.actionLabel ?? 'Undo'}
              </button>
            )}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export default ToastProvider;
