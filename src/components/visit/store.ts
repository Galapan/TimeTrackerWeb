import { useSyncExternalStore } from 'react';

// La visita, medida como TimeTracker mide una jornada: cuánto tiempo pasó en cada sección. Vive en
// memoria: no se guarda ni se envía, y al recargar empieza de cero.

/** Las secciones de la página, con los colores que el producto da a las actividades. */
export const SECTIONS = [
  { id: 'inicio', name: 'Inicio', color: '#64748b' },
  { id: 'registro', name: 'Registro', color: '#2563eb' },
  { id: 'cliente', name: 'Cliente', color: '#0891b2' },
  { id: 'revision', name: 'Revisión', color: '#16a34a' },
  { id: 'rentabilidad', name: 'Rentabilidad', color: '#ca8a04' },
  { id: 'conti', name: 'Preguntas', color: '#9333ea' },
  { id: 'privacidad', name: 'Privacidad', color: '#f6f2ea' },
  { id: 'despacho', name: 'Despacho', color: '#ea580c' },
  { id: 'visita', name: 'Tu visita', color: '#0d9488' },
] as const;

interface Visit {
  /** Índice en SECTIONS de la sección que se está viendo. */
  current: number;
  /** Segundos en cada sección. */
  seconds: number[];
  paused: boolean;
  /** Confirmada al final de la página: deja de contar. */
  confirmed: boolean;
}

const initial: Visit = {
  current: 0,
  seconds: SECTIONS.map(() => 0),
  paused: false,
  confirmed: false,
};
let state = initial;
const listeners = new Set<() => void>();

export const visit = {
  get: () => state,
  set(change: Partial<Visit>) {
    state = { ...state, ...change };
    for (const listener of listeners) listener();
  },
  /** Suma un segundo a la sección actual, si no está en pausa ni confirmada. */
  tick() {
    if (state.paused || state.confirmed) return;
    visit.set({ seconds: state.seconds.map((s, i) => (i === state.current ? s + 1 : s)) });
  },
};

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useVisit() {
  return useSyncExternalStore(subscribe, visit.get, () => initial);
}
