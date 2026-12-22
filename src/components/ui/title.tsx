'use client';

import { useRef } from 'react';
import { gsap, MOTION_OK, SplitText, useGSAP } from '@/lib/gsap';

/** Título de sección. La primera vez que se ve, sus líneas suben desde detrás de una máscara. */
export function Title({ children, className = '' }: { children: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      SplitText.create(ref.current, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'title-line',
        autoSplit: true,
        onSplit: ({ lines }) =>
          gsap.from(lines, {
            // Con top y no con transform, que desenfoca el texto (globals.css).
            top: '1.2em',
            duration: 0.8,
            // La segunda línea sale más cerca de la primera que la tercera de la segunda.
            stagger: { each: 0.08, ease: 'power1.in' },
            scrollTrigger: { trigger: ref.current, start: 'top 82%', once: true },
          }),
      });
    });
  });

  return (
    <h2 ref={ref} className={`text-title ${className}`}>
      {children}
    </h2>
  );
}
