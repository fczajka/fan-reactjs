import type { Dispatch, ReactNode, SetStateAction } from 'react';
import type { FoodResponse } from './Interfaces';

export type Status = 'loading' | 'loaded' | 'error';

export type ButtonChildren = ReactNode;

export type SetStateActionString = Dispatch<SetStateAction<string>>;

export type SetStateActionFoodsResponse = Dispatch<
  SetStateAction<FoodResponse[]>
>;
