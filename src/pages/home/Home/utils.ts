import type { LoadingCircleProps } from './interface';

export const displayLoadingCircle = ({
  isLoading,
  isClicked,
  shouldReduceMotion,
}: LoadingCircleProps) => {
  return isLoading && isClicked && !shouldReduceMotion;
};

export const getNutrientDisplayName = (nutrientName: string): string => {
  return nutrientName === 'Carbohydrate, by difference'
    ? 'Total carbohydrates'
    : nutrientName;
};
