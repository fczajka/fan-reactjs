import type { ReactElement } from 'react';

export interface ReactElementChildren {
  children: ReactElement;
}

export interface ModalProps {
  /** `remember` keeps the modal closed on later visits. */
  onClose: (remember: boolean) => void;
}
