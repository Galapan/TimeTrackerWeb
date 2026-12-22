import { SECTIONS } from './store';

// La barra se llena a los tres minutos; una visita más larga la reparte entera.
const SCALE = 180;

/**
 * La visita como barra del día: un tramo por sección, del ancho de su tiempo.
 */
export function Strip({
  seconds,
  full,
  smooth,
  gap = 1,
  className,
}: {
  seconds: number[];
  /** Ocupa todo el ancho aunque la visita sea corta. */
  full?: boolean;
  /**
   * Cada ancho tarda en llegar el mismo segundo que tarda el reloj en sumar: avanza sin saltos.
   * Recalcula la página en cada cuadro, así que solo vale en una barra grande y a la vista; en una
   * chica, cada segundo es menos de un píxel.
   */
  smooth?: boolean;
  /** Separación entre tramos, en px. */
  gap?: number;
  className: string;
}) {
  const total = seconds.reduce((sum, s) => sum + s, 0);
  const scale = Math.max(total, full ? 1 : SCALE);
  const last = seconds.findLastIndex((s) => s > 0);
  return (
    <div aria-hidden className={`flex overflow-hidden bg-raised-hover ${className}`}>
      {/* Están todos desde el principio, sin ancho: uno nuevo crece desde cero. */}
      {SECTIONS.map((section, i) => (
        <span
          key={section.id}
          className={`shrink-0 border-page ${smooth ? 'transition-[width,border-width] duration-1000 ease-linear motion-reduce:transition-none' : ''}`}
          style={{
            width: `${(seconds[i] / scale) * 100}%`,
            borderRightWidth: seconds[i] > 0 && i < last ? gap : 0,
            backgroundColor: section.color,
          }}
        />
      ))}
    </div>
  );
}
