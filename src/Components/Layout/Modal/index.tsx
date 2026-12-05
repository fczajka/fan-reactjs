import Logic from './Logic';
import Modal from './Modal';
import type { ModalProps } from './interface';

function WrapperModal({ onClose }: ModalProps) {
  return (
    <Logic>
      <Modal onClose={onClose} />
    </Logic>
  );
}

export default WrapperModal;
