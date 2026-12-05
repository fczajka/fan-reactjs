import type { InitialState } from '@interfaces';

export interface TableBodyProps {
  data: InitialState;
}

export interface TableHeadProps {
  IsOpen: boolean;
  SetIsOpen: (isOpen: boolean) => void;
}

export interface CardProps {
  foodName: string;
  nutrients: {
    name: string;
    value: string | number;
    unit?: string;
  }[];
}
