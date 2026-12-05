import type { Dispatch, JSX, ReactElement, SetStateAction } from 'react';
import type { FoodResponse } from './Interfaces';

export type Status = 'loading' | 'loaded' | 'error';

export type ButtonChildren =
  (string | ReactElement)[] | string | JSX.Element | number;

export type SetStateActionString = Dispatch<SetStateAction<string>>;

export type SetStateActionFoodsResponse = Dispatch<
  SetStateAction<FoodResponse[]>
>;

export type ChangeValues = 1 | 5 | 10 | 100;

export type ChangableValues = ChangeValues[];
