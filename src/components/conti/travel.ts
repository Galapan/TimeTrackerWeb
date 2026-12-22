import { visit } from '@/components/visit/store';
import { gsap } from '@/lib/gsap';
import type { AuraCristalElement, AuraState } from './aura-cristal';
import type { Intro } from './intro';

// Dónde está el borde de arriba de la zona siguiente, en fracción de la ventana, cuando Conti sale
// hacia ella y cuando ya llegó (una estación puede pedir otro con `data-arrive`).
const LEAVE = 0.92;
const ARRIVE = 0.28;
/** Píxeles libres que deja arriba antes de irse a la barra de la visita. */
const EDGE = 16;
/** Segundos de retraso con que sigue a su lugar: flota detrás del scroll, no va pegado. */
const LAG = 0.085;
/** El dibujo deja aire alrededor: la esfera mide el 60% de la caja. */
const SPHERE = 0.6;

const { clamp, interpolate } = gsap.utils;
const smooth = (t: number) => t * t * (3 - 2 * t);

export interface Place {
  x: number;
  y: number;
  /** Diámetro de la esfera. */
  d: number;
}

function placeOf(station: HTMLElement): Place {
  const r = station.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, d: r.width };
}

/**
 * Mueve la capa de Conti por las estaciones de la página, sin que salga nunca de la vista: si su
 * estación se va por arriba antes de que asome la siguiente, baja a su lugar en la barra de la
 * visita (o la espera arriba, si la barra se retiró); si la siguiente todavía queda abajo, la
 * espera encima de la barra. Devuelve cómo detenerlo.
 */
export function travel(
  layer: HTMLElement,
  conti: AuraCristalElement,
  bar: HTMLElement,
  intro: Intro | null,
) {
  const perch = bar.querySelector('[data-perch]') as HTMLElement;
  const all = [...document.querySelectorAll<HTMLElement>('[data-conti]')];
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  // Sin movimiento algunas escenas no se muestran, y su estación tampoco cuenta.
  let stations: HTMLElement[] = [];
  const findStations = () => {
    stations = all.filter((s) => s.checkVisibility());
  };
  findStations();
  window.addEventListener('resize', findStations);
  still.addEventListener('change', findStations);

  let at: Place | null = null;
  let tilt = 0;
  let placed = '';
  let active: HTMLElement | null = null;
  let lastScroll = window.scrollY;
  let direction = 1;

  const tick = (_time: number, deltaMs: number) => {
    // Durante la entrada, la mirada y el estado los lleva ella (intro.ts).
    const entering = intro !== null && intro.opened < 1;
    const view = window.innerHeight;
    const rest = document.documentElement.scrollHeight - view - window.scrollY;
    // El borde de arriba de la barra, o el de abajo de la ventana si la barra se retiró.
    const floor = Math.min(view, bar.getBoundingClientRect().top);
    const away = floor === view;
    const above = (p: Place): Place => ({ ...p, y: Math.min(p.y, floor - p.d / 2) });

    // En qué tramo va: entre la estación `i` y la siguiente, y cuánto lleva recorrido.
    let i = 0;
    let progress = 0;
    for (let next = 1; next < stations.length; next++) {
      const zone = stations[next].closest('[data-zone]') ?? stations[next];
      const top = zone.getBoundingClientRect().top / view;
      // Si la página se acaba antes, llega justo al final.
      const arrive = Math.max(Number(stations[next].dataset.arrive ?? ARRIVE), top - rest / view);
      progress = clamp(0, 1, (LEAVE - top) / (LEAVE - arrive));
      if (progress < 1) break;
      i = next;
      progress = 0;
    }

    const next = stations[Math.min(i + 1, stations.length - 1)];
    const nearest = progress < 0.5 ? stations[i] : next;

    // Cuánto de él está ya en la barra: empieza al tocar el borde de arriba de la ventana.
    // En la portada sí asoma por detrás de ella.
    const here = i === 0 ? placeOf(stations[0]) : above(placeOf(stations[i]));
    const hidden = clamp(0, 1, (EDGE + here.d / 2 - here.y) / (here.d * 0.7));
    const seat = away ? { ...here, y: EDGE + here.d / 2 } : placeOf(perch);
    const from = {
      x: interpolate(here.x, seat.x, smooth(hidden)),
      y: interpolate(here.y, seat.y, smooth(hidden)),
      d: interpolate(here.d, seat.d, smooth(hidden)),
    };
    let perched = hidden === 1 && progress === 0;
    let onBar = hidden > 0.5 && !away;

    if (still.matches) {
      // Sin movimiento: está quieto en el lugar más cercano que se vea y cambia con un fundido.
      at = placeOf(nearest);
      perched = at.y < 0 || at.y > floor;
      onBar = perched && !away;
      if (perched) at = seat;
      const place = perched ? perch : nearest;
      if (active && active !== place) layer.animate({ opacity: [0, 1] }, 200);
      active = place;
    } else {
      const to = above(placeOf(next));
      const t = smooth(progress);
      // El camino hace un arco hacia afuera de la recta.
      const bow = Math.sin(Math.PI * t) * 0.12;
      const d = interpolate(from.d, to.d, t);
      const x = interpolate(from.x, to.x, t) + (to.y - from.y) * bow;
      const target = {
        x: clamp(d / 2, window.innerWidth - d / 2, x),
        y: interpolate(from.y, to.y, t) - Math.abs(to.x - from.x) * bow,
        d,
      };
      const dt = Math.min(deltaMs / 1000, 0.1);
      const k = 1 - Math.exp(-dt / LAG);
      const previous: Place = at ?? target;
      at = entering ? flight(intro.place(), target, intro.t) : between(previous, target, k);
      // Al irse de la barra sigue por encima de ella hasta que deja de tocarla.
      onBar &&= progress === 0 || at.y + at.d / 2 > floor;
      // Se inclina hacia donde va.
      const lean = dt > 0 ? clamp(-14, 14, ((at.x - previous.x) / dt) * 0.014) : 0;
      tilt = interpolate(tilt, lean, k);

      if (window.scrollY !== lastScroll) direction = Math.sign(window.scrollY - lastScroll);
      lastScroll = window.scrollY;
      const travelling = progress > 0.08 && progress < 0.92;
      if (entering) intro.open(at);
      else if (travelling) gaze(towards(from, to, direction));
      else gaze(hidden > 0 && progress === 0 ? undefined : nearest.dataset.look);
    }

    const scale = at.d / SPHERE / conti.offsetWidth;
    const half = conti.offsetWidth / 2;
    // Redondeado, para que al detenerse deje de cambiar.
    const transform = `translate3d(${(at.x - half).toFixed(2)}px, ${(at.y - half).toFixed(2)}px, 0) rotate(${tilt.toFixed(2)}deg) scale(${scale.toFixed(5)})`;
    if (transform !== placed) {
      placed = transform;
      conti.style.transform = transform;
    }

    // En la barra va por encima de ella. En lo demás, detrás del contenido.
    layer.style.zIndex = entering ? '60' : onBar ? '40' : '';
    bar.toggleAttribute('data-perched', perched);
    if (!entering) pose(nearest);
  };

  // Los atributos solo se tocan cuando cambian: cada cambio arranca una transición en el dibujo.
  let look: string | undefined;
  const gaze = (value: string | undefined) => {
    if (value === look) return;
    look = value;
    if (value) conti.setAttribute('look', value);
    else conti.removeAttribute('look');
  };

  let state: AuraState = 'idle';
  let eyes: string | undefined;
  const pose = (station: HTMLElement) => {
    const wanted = visit.get().paused ? 'sleep' : (station.dataset.conti as AuraState);
    if (wanted !== state) {
      state = wanted;
      conti.setState(wanted);
    }
    if (station.dataset.eyes !== eyes) {
      eyes = station.dataset.eyes;
      if (eyes) conti.setAttribute('eyes', eyes);
      else conti.removeAttribute('eyes');
    }
  };

  gsap.ticker.add(tick);
  tick(0, 0);
  return () => {
    gsap.ticker.remove(tick);
    window.removeEventListener('resize', findStations);
    still.removeEventListener('change', findStations);
  };
}

const between = (a: Place, b: Place, t: number): Place => ({
  x: interpolate(a.x, b.x, t),
  y: interpolate(a.y, b.y, t),
  d: interpolate(a.d, b.d, t),
});

/** El vuelo de la entrada: sube un poco a medio camino. */
function flight(from: Place, to: Place, t: number): Place {
  const place = between(from, to, t);
  return { ...place, y: place.y - Math.sin(Math.PI * t) * Math.abs(to.x - from.x) * 0.12 };
}

/** Dirección del viaje como mirada, redondeada para no cambiarla en cada cuadro. */
function towards(from: Place, to: Place, direction: number) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  const axis = (n: number) => (Math.round((n / length) * direction * 5) / 5).toFixed(1);
  return `${axis(dx)} ${axis(dy)}`;
}
