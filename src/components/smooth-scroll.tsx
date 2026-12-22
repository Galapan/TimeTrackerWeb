'use client';

import Lenis from 'lenis';
import { useEffect } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';

/**
 * Scroll suave de la página. Lenis avanza con el reloj de GSAP y va primero en cada cuadro: así
 * ScrollTrigger y Conti leen la posición de ese mismo cuadro. Con "reducir movimiento", Lenis deja
 * el scroll como el del sistema.
 */
export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({ anchors: true });
    lenis.on('scroll', ScrollTrigger.update);
    const advance = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(advance, false, true);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(advance);
      lenis.destroy();
    };
  }, []);

  return null;
}
