// Tipos de <aura-cristal>, el personaje del agente. aura-cristal.js es una copia del que usa el
// producto. Lo único distinto es que su primer comentario empieza con `/*` y no con `/*!`, para que no
// se conserve en los archivos que recibe el navegador.
import type { DetailedHTMLProps, HTMLAttributes } from 'react';

export type AuraState =
  'idle' | 'hello' | 'listen' | 'think' | 'talk' | 'alert' | 'happy' | 'sleep';

export interface AuraCristalElement extends HTMLElement {
  setState(state: AuraState): void;
  /** Reproduce un estado `ms` milisegundos y vuelve al anterior. */
  play(state: AuraState, ms?: number): void;
}

interface AuraCristalAttributes
  extends DetailedHTMLProps<HTMLAttributes<AuraCristalElement>, AuraCristalElement> {
  state?: AuraState;
  size?: string;
  glass?: 'clear' | 'solid';
  follow?: '';
  'no-shadow'?: '';
  'no-appear'?: '';
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'aura-cristal': AuraCristalAttributes;
    }
  }
}
