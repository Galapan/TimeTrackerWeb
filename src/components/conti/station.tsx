import type { Ref } from 'react';
import type { AuraState } from './aura-cristal';

/**
 * Lugar de Conti en una sección: una caja vacía del tamaño de la esfera. Conti es uno solo y viaja
 * de una estación a la siguiente con el scroll (travel.ts). Empieza a moverse cuando asoma la zona
 * de la siguiente: el ancestro con `data-zone`.
 */
export function Station({
  state = 'idle',
  look,
  eyes,
  arrive,
  className,
  children,
  ref,
}: {
  state?: AuraState;
  /** Hacia dónde mira: "x y", cada uno de -1 a 1. Sin él, sigue el cursor. */
  look?: string;
  eyes?: 'closed';
  /** Dónde está el borde de arriba de la zona cuando Conti ya llegó, en fracción de la ventana. */
  arrive?: number;
  /** Posición y ancho; el alto sale del ancho. */
  className: string;
  children?: React.ReactNode;
  ref?: Ref<HTMLDivElement>;
}) {
  return (
    <div
      ref={ref}
      aria-hidden
      data-conti={state}
      data-look={look}
      data-eyes={eyes}
      data-arrive={arrive}
      className={`pointer-events-none aspect-square ${className}`}
    >
      {children}
    </div>
  );
}
