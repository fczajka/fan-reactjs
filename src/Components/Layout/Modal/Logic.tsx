import { createPortal } from 'react-dom';
import type { ReactElementChildren } from './interface';

// Renders into the #modal element from index.html. Rendering straight into a
// node that is already in the document lets autoFocus work on mount.
function Logic({ children }: ReactElementChildren) {
  const modalRoot = document.getElementById('modal');
  return modalRoot ? createPortal(children, modalRoot) : children;
}

export default Logic;
