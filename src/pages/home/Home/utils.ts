import type { LoadingCircleProps } from './interface';

export const displayLoadingCircle = ({
  isLoading,
  isClicked,
  shouldReduceMotion,
}: LoadingCircleProps) => {
  return isLoading && isClicked && !shouldReduceMotion;
};
