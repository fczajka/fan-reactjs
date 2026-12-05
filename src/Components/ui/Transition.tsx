import { m, useReducedMotion } from 'motion/react';
import type { JSXChildren } from './interface';
import { animations, animationsWithReducedMotion } from './constants';

function Transition({ children }: JSXChildren) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <m.div
      variants={shouldReduceMotion ? animationsWithReducedMotion : animations}
      initial='initial'
      animate='animate'
      exit='exit'
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.3 }}
    >
      {children}
    </m.div>
  );
}

export default Transition;
