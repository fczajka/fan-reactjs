import { type RefObject, useEffect } from 'react';

export function useCloseOutside<T extends HTMLElement>(
  ref: RefObject<T | null>,
  onClose: () => void,
) {
  useEffect(() => {
    function handleCloseClick(event: MouseEvent) {
      const { target } = event;
      if (!(target instanceof Node) || ref.current?.contains(target)) return;
      // Clicks on toasts (such as Undo) must not close the dialog.
      if (
        target instanceof Element &&
        target.closest('[data-keep-dialog-open]')
      ) {
        return;
      }
      onClose();
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      onClose();
    }

    document.addEventListener('mouseup', handleCloseClick);
    document.addEventListener('keyup', handleEscape);

    return () => {
      document.removeEventListener('mouseup', handleCloseClick);
      document.removeEventListener('keyup', handleEscape);
    };
  }, [ref, onClose]);
}
