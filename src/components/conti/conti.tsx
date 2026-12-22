'use client';

import { useEffect, useRef } from 'react';
import { motionFeatures } from '@/components/motion-provider';
import type { AuraCristalElement, AuraState } from './aura-cristal';
import { createIntro } from './intro';
import { travel } from './travel';

/** Estilos, imágenes y scripts de la página. */
const pageLoaded = () =>
  new Promise<void>((resolve) => {
    if (document.readyState === 'complete') resolve();
    else window.addEventListener('load', () => resolve(), { once: true });
  });

/**
 * Los adornos de cada estado están siempre dibujados y animándose, aunque no se vean, y cada uno
 * obliga a recalcular la página en cada cuadro. Fuera de su estado, quedan en pausa.
 */
const RESTING = (
  ['sleep', 'happy', 'listen', 'think', 'talk', 'alert', 'hello'] satisfies AuraState[]
)
  .map((state) => `svg:not([data-s=${state}]) .a-${state} * { animation-play-state: paused; }`)
  .join('\n');

/**
 * Conti: uno solo para toda la página, en una capa fija entre los fondos y el contenido. Mientras
 * se carga, duerme en la entrada (intro.ts); sin ella, la portada muestra su imagen fija (hero.tsx).
 */
export function Conti() {
  const layer = useRef<HTMLDivElement>(null);
  const conti = useRef<AuraCristalElement>(null);

  useEffect(() => {
    let stop: (() => void) | undefined;
    let cancelled = false;
    const start = async () => {
      const bar = document.getElementById('barra');
      if (!layer.current || !conti.current || !bar) return;
      const intro = createIntro(layer.current, conti.current);

      // Registra un elemento del navegador: solo puede cargarse en el cliente.
      const drawing = import('./aura-cristal.js');
      await drawing;
      if (cancelled || !layer.current || !conti.current) return;
      const resting = document.createElement('style');
      resting.textContent = RESTING;
      conti.current.shadowRoot?.append(resting);
      const land = travel(layer.current, conti.current, bar, intro);
      stop = () => {
        intro?.stop();
        land();
        resting.remove();
      };
      document.documentElement.dataset.contiReady = '';
      await intro?.play([drawing, document.fonts.ready, motionFeatures(), pageLoaded()]);
      if (!cancelled && window.scrollY < window.innerHeight / 2) conti.current?.play('hello', 2600);
    };
    start();
    return () => {
      cancelled = true;
      stop?.();
      delete document.documentElement.dataset.contiReady;
    };
  }, []);

  return (
    <div
      ref={layer}
      aria-hidden
      className="conti-layer pointer-events-none fixed inset-0 z-10 *:absolute *:top-0 *:left-0"
    >
      <aura-cristal
        ref={conti}
        size="calc(var(--conti-hero) / 0.6)"
        glass="solid"
        follow=""
        no-shadow=""
        no-appear=""
      />
    </div>
  );
}
