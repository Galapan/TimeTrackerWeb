import { gsap } from '@/lib/gsap';
import type { AuraCristalElement } from './aura-cristal';
import type { Place } from './travel';

/** Lo menos que dura cada paso, en ms: con todo en caché se alcanza a ver cómo despierta. */
const STEP = 250;
/** Un recurso que tarda más que esto, en ms, ya no detiene la entrada. */
const PATIENCE = 10_000;
/** Segundos que tarda en volar a su lugar. */
const FLIGHT = 0.7;
/** Segundos que tarda la página en abrirse, cuando ya llegó. */
const OPENING = 0.6;
/** Cuántas veces más rápido va si la persona no quiere esperar. */
const HURRY = 4;
/** Lo que la apura, siempre después de que todo cargó. */
const NUDGES = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const;

/** Milisegundos que tarda la línea en volverse el dibujo completo. */
const COLORING = 300;

/**
 * Mientras se carga, Conti es solo línea: el círculo, los ojos y sus expresiones. Al quitar
 * `data-outline`, el cuerpo aparece con un fundido. Ponerlo no se anima: el cuerpo asomaría al
 * empezar la entrada.
 */
const OUTLINE = `
  :host { --eye: .25s; }
  :host(:not([data-outline])) .turn > :not(.acc, .look) {
    transition: opacity ${COLORING}ms ease, fill-opacity ${COLORING}ms ease, stroke ${COLORING}ms ease, stroke-opacity ${COLORING}ms ease, stroke-width ${COLORING}ms ease;
  }
  :host([data-outline]) .turn > :not(.acc, .look, .rim) { opacity: 0; transition: none; }
  :host([data-outline]) .turn > .rim { fill-opacity: 0; stroke: #F6F2EA; stroke-opacity: 1; stroke-width: 2; transition: none; }
  :host([data-outline]) .z { fill: #F6F2EA; }
`;

export interface Intro {
  /** Cuánto lleva del vuelo: 0 en el centro, 1 en su lugar. */
  t: number;
  /** Cuánto se ha abierto la página, de 0 a 1. */
  opened: number;
  place(): Place;
  /** Recorta la cubierta alrededor de Conti, según `opened`. */
  open(at: Place): void;
  /** Lo despierta conforme se cumplen `loads`; con todos, lo lleva a su lugar y abre la página. */
  play(loads: Promise<unknown>[]): Promise<void>;
  stop(): void;
}

/**
 * La entrada (reveal.tsx). `data-intro` en la raíz dice en qué va: `loading`, `open` mientras la
 * página se abre y `done`. Devuelve null si ya pasó o si se pidió reducir el movimiento.
 */
export function createIntro(layer: HTMLElement, conti: AuraCristalElement): Intro | null {
  const { dataset } = document.documentElement;
  const cover = document.getElementById('entrada');
  const drawing = cover?.querySelector('svg');
  if (!cover || !drawing || dataset.intro === 'open' || dataset.intro === 'done') return null;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null;

  dataset.intro = 'loading';
  // Antes de que el componente exista: así nace dormido, sin cerrar los ojos a la vista.
  conti.setAttribute('state', 'sleep');
  conti.dataset.outline = '';
  let stopped = false;
  let tween: gsap.core.Tween | undefined;

  let hurried = false;
  let skipWaits = () => {};
  const nudged = new Promise<void>((resolve) => {
    skipWaits = resolve;
  });
  const hurry = () => {
    hurried = true;
    skipWaits();
    tween?.timeScale(HURRY);
    ignore();
  };
  const ignore = () => {
    for (const nudge of NUDGES) window.removeEventListener(nudge, hurry);
  };
  for (const nudge of NUDGES) window.addEventListener(nudge, hurry, { passive: true });

  const intro: Intro = {
    t: 0,
    opened: 0,
    place() {
      const r = drawing.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, d: r.width };
    },
    open({ x, y }) {
      if (intro.opened === 0) return;
      const { innerWidth: w, innerHeight: h } = window;
      const r = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) * intro.opened;
      cover.style.clipPath = `path(evenodd, "M0 0H${w}V${h}H0ZM${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z")`;
    },
    async play(loads) {
      const style = document.createElement('style');
      style.textContent = OUTLINE;
      conti.shadowRoot?.append(style);
      // Ya flotaba sin verse: vuelve a empezar para coincidir con el dibujo que releva.
      for (const animation of conti.shadowRoot?.getAnimations() ?? []) animation.currentTime = 0;
      const reached = progress(loads);
      const step = async (share: number) => {
        await Promise.all([reached(share), Promise.race([wait(STEP), nudged])]);
        return !stopped;
      };
      const move = async (vars: gsap.TweenVars) => {
        tween = gsap.to(intro, vars).timeScale(hurried ? HURRY : 1);
        await tween;
        return !stopped;
      };

      // El animado aparece encima del dibujo, y el dibujo se va cuando ya no se ve.
      await layer.animate({ opacity: [0, 1] }, 200).finished;
      if (stopped) return;
      drawing.style.visibility = 'hidden';

      // Dormido, asoma un ojo y mira de reojo.
      if (!(await step(0.4))) return;
      conti.setAttribute('eyes', 'peek');
      if (!(await step(0.8))) return;
      conti.setAttribute('look', '0.7 0');

      // Todo está cargado: despierta, mira hacia donde va y sale.
      if (!(await step(1))) return;
      conti.setState('idle');
      conti.removeAttribute('eyes');
      conti.setAttribute('look', '0 0');
      if (!(await step(1))) return;
      conti.setAttribute('look', '0.9 -0.1');
      if (!(await move({ t: 1, duration: FLIGHT, ease: 'power3.inOut' }))) return;

      // Ya en su lugar, toma color y la página se abre.
      dataset.intro = 'open';
      delete conti.dataset.outline;
      if (!(await move({ opened: 1, duration: OPENING, ease: 'power2.out' }))) return;
      conti.removeAttribute('look');
      setTimeout(() => style.remove(), COLORING);
      ignore();
      dataset.intro = 'done';
    },
    stop() {
      stopped = true;
      tween?.kill();
      ignore();
    },
  };
  return intro;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Devuelve cómo esperar a que se cumpla una parte de `loads`, de 0 a 1. Lo que falla también cuenta. */
function progress(loads: Promise<unknown>[]) {
  let done = 0;
  let waiting: { share: number; resolve: () => void }[] = [];
  const count = () => {
    done += 1;
    waiting = waiting.filter(({ share, resolve }) => {
      if (done / loads.length < share) return true;
      resolve();
      return false;
    });
  };
  for (const load of loads) Promise.race([load, wait(PATIENCE)]).then(count, count);
  return (share: number) =>
    new Promise<void>((resolve) => {
      if (done / loads.length >= share) resolve();
      else waiting.push({ share, resolve });
    });
}
