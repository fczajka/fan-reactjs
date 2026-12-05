import type { ButtonTypes } from '@enums';
import type { ButtonChildren } from '@types';
import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';

export interface ButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'type' | 'children'
> {
  children: ButtonChildren;
  callback: () => void;
  /** Accessible name; leave out to use the visible text. */
  aria?: string;
  type: ButtonTypes;
  myStyle: string;
  ref?: Ref<HTMLButtonElement>;
}

export interface JSXChildren {
  children: ReactNode;
}
