'use client';

import { LazyMotion, MotionConfig } from 'motion/react';

export const motionFeatures = () =>
  import('@/lib/motion-features').then((module) => module.default);

/** Lo que responde a un clic va con un resorte sin rebote, como en el producto. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={motionFeatures} strict>
      <MotionConfig reducedMotion="user" transition={{ type: 'spring', bounce: 0, duration: 0.4 }}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
