import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ReactElementChildren } from './interface';

function Logic({ children }: ReactElementChildren) {
  const [el] = useState(() => document.createElement('div'));

  useEffect(() => {
    const modalRoot = document.getElementById('modal');
    if (!modalRoot) return;

    modalRoot.appendChild(el);

    // eslint-disable-next-line consistent-return
    return () => {
      modalRoot.removeChild(el);
    };
  }, [el]);

  return createPortal(<>{children}</>, el);
}

export default Logic;
