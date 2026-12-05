import { FaRegTimesCircle } from 'react-icons/fa';
import type { ModalProps } from './interface';
import { modalLink, modalLinkText, modalText } from './constants';
import { ButtonTypes } from '@enums';
import { Button } from '@ui';
import { useRef } from 'react';
import { useCloseOutside } from '@useCloseOutside';

function Modal({ onClose }: ModalProps) {
  const ref = useRef<HTMLDivElement>(null);

  useCloseOutside(ref, () => onClose(false));

  return (
    <div className='fixed w-full h-full flex justify-center items-center bg-neutral-900/70 z-30'>
      <div
        ref={ref}
        role='dialog'
        aria-modal='true'
        aria-label='Data source'
        className='relative flex bg-sunrise-soft px-8 py-4 rounded-primary max-w-xs lg:max-w-lg'
      >
        <p className='basis-5/6'>
          {modalText}
          <a
            className='ml-2 underline'
            href={modalLink}
            target='_blank'
            rel='noopener noreferrer'
          >
            {modalLinkText}
          </a>
        </p>
        <Button
          autoFocus
          callback={() => onClose(true)}
          aria='Close modal'
          type={ButtonTypes.button}
          myStyle='absolute top-4 right-4 text-3xl hover:bg-lavender-bright'
        >
          <FaRegTimesCircle aria-hidden='true' />
        </Button>
      </div>
    </div>
  );
}

export default Modal;
