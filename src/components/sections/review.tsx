'use client';

import { m } from 'motion/react';
import { useRef, useState } from 'react';
import { Station } from '@/components/conti/station';
import { Stamp } from '@/components/ui/stamp';
import { Title } from '@/components/ui/title';
import { type Block, DAY, WORKDAY } from '@/lib/data';
import { hm } from '@/lib/format';
import { gsap, MOTION_OK, ScrollTrigger, STILL, useGSAP } from '@/lib/gsap';

const TOTAL = DAY.reduce((sum, block) => sum + block.minutes, 0);
/** Minuto de la jornada en que empieza cada bloque. */
const STARTS = DAY.map((_, i) => DAY.slice(0, i).reduce((sum, b) => sum + b.minutes, 0));

// Conti recorre la barra en este tramo del scroll; lo que queda es para ver el día confirmado.
const RUN = [0.06, 0.8] as const;
/** Separación entre bloques, en px. */
const GAP = 3;

/** Contorno de un tramo de la barra de `x0` a `x1`, hundido alrededor de `cx`. */
function ribbon(x0: number, x1: number, cx: number, dip: number, thickness: number) {
  const spread = thickness * 2.6;
  const steps = Math.max(2, Math.ceil((x1 - x0) / 10));
  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = x0 + ((x1 - x0) * i) / steps;
    const y = dip * Math.exp(-(((x - cx) / spread) ** 2));
    top.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
    bottom.unshift(`${x.toFixed(1)} ${(y + thickness).toFixed(1)}`);
  }
  return `M${[...top, ...bottom].join('L')}Z`;
}

/** Conti recorre la barra del día, que se hunde bajo él, y cada bloque queda confirmado a su paso. */
export function Review() {
  const section = useRef<HTMLElement>(null);
  const bar = useRef<SVGSVGElement>(null);
  const station = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [confirmed, setConfirmed] = useState(false);

  useGSAP(
    () => {
      const svg = bar.current as SVGSVGElement;
      const conti = station.current as HTMLDivElement;
      const blocks = svg.querySelectorAll<SVGPathElement>('#dia path');
      const rest = svg.querySelector('.day-rest') as SVGPathElement;
      const swept = svg.querySelector('.day-swept') as SVGRectElement;

      const r = conti.offsetWidth / 2;
      /** `minute`: hasta dónde llegó Conti. `weight`: cuánto pesa, de 0 (aún no llega) a 1. */
      const draw = (minute: number, weight: number) => {
        const width = svg.clientWidth;
        const thickness = svg.clientHeight;
        const at = (min: number) => (min / WORKDAY) * width;
        const cx = at(minute);
        const dip = thickness * 0.5 * weight;
        blocks.forEach((path, i) => {
          const x1 = at(STARTS[i] + DAY[i].minutes) - GAP;
          path.setAttribute('d', ribbon(at(STARTS[i]), x1, cx, dip, thickness));
        });
        rest.setAttribute('d', ribbon(at(TOTAL), width, cx, dip, thickness));
        swept.setAttribute('width', String(cx * weight));
        gsap.set(conti, { x: cx - r, y: dip - 2 * r });
        setIndex(
          Math.max(
            0,
            STARTS.findLastIndex((start) => start < minute),
          ),
        );
        setConfirmed(minute >= TOTAL);
      };

      const media = gsap.matchMedia();
      media.add(MOTION_OK, () => {
        // Cae en el primer minuto en que cabe entero en la ventana.
        const room = r + 8 - svg.getBoundingClientRect().left;
        const first = Math.max(0, (room / svg.clientWidth) * WORKDAY);
        let minute = first;
        let weight = 0;
        const land = ScrollTrigger.create({
          trigger: section.current,
          start: 'top 55%',
          end: 'top 15%',
          onUpdate: (self) => {
            weight = self.progress;
            draw(minute, weight);
          },
        });
        const run = ScrollTrigger.create({
          trigger: section.current,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: (self) => {
            const run = gsap.utils.clamp(0, 1, (self.progress - RUN[0]) / (RUN[1] - RUN[0]));
            minute = gsap.utils.interpolate(first, TOTAL, run);
            draw(minute, weight);
          },
          onRefresh: () => {
            weight = land.progress;
            draw(minute, weight);
          },
        });
        run.refresh();
      });
      media.add(STILL, () => {
        const still = () => {
          draw(TOTAL, 0);
          swept.setAttribute('width', '100%');
        };
        still();
        window.addEventListener('resize', still);
        return () => window.removeEventListener('resize', still);
      });
    },
    { scope: section },
  );

  const block = DAY[index];

  return (
    <section
      ref={section}
      id="revision"
      data-zone
      tabIndex={-1}
      className="relative h-[380svh] still:h-auto"
    >
      <div className="sticky top-0 z-20 h-svh overflow-clip still:relative still:h-auto">
        <div className="shell flex h-full flex-col justify-between pt-10 pb-24 lg:pt-[clamp(3rem,9svh,5rem)] lg:pb-28 still:gap-16">
          <Title className="lg:text-right">Tú solo lo confirmas</Title>

          <div className="relative mt-20 lg:mt-0 still:mt-28 lg:still:mt-44">
            <Station
              ref={station}
              state={confirmed ? 'happy' : 'idle'}
              look="0.4 1"
              className="absolute top-0 left-0 w-24 lg:w-[min(11rem,20svh)]"
            />
            <svg
              ref={bar}
              role="img"
              aria-label={`Un día de trabajo: ${hm(TOTAL)} de ${hm(WORKDAY)}, en ${DAY.length} bloques`}
              className="block h-9 w-full overflow-visible lg:h-14"
            >
              <defs>
                <g id="dia">
                  {DAY.map((b, i) => (
                    <path key={STARTS[i]} fill={b.color} />
                  ))}
                </g>
                <clipPath id="recorrido">
                  <rect className="day-swept" y="-10" height="200" />
                </clipPath>
              </defs>
              <path className="day-rest fill-raised" />
              <use href="#dia" opacity="0.25" />
              <use href="#dia" clipPath="url(#recorrido)" />
            </svg>
            <p className="absolute top-full right-0 mt-6 text-ink-3 text-sm lg:top-auto lg:bottom-full lg:mt-0 lg:mb-3">
              Faltan {hm(WORKDAY - TOTAL)} de {hm(WORKDAY)}
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-12 lg:items-end lg:gap-6">
            {/* La lectura anterior se va de golpe: con scroll rápido, dos encimadas no se leen. */}
            <m.div
              key={confirmed ? 'total' : index}
              initial={{ opacity: 0.3, top: 8 }}
              animate={{ opacity: 1, top: 0 }}
              transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
              className="relative flex items-center gap-5 lg:col-span-7 lg:gap-8"
            >
              <span className="text-title tabular-nums">
                {hm(confirmed ? TOTAL : block.minutes)}
              </span>
              {confirmed ? <Stamp>Día confirmado</Stamp> : <Reading block={block} />}
            </m.div>
            <div className="relative lg:col-span-4 lg:col-start-9">
              <p className="text-ink-2 text-lead">
                Al final del día cada quien revisa sus bloques y corrige lo que haga falta. Solo lo
                confirmado llega a los reportes.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** De quién y de qué es el bloque bajo Conti. Lo que no reconoció, lo elige la persona. */
function Reading({ block }: { block: Block }) {
  const known = Boolean(block.client);
  return (
    <span className="flex flex-col">
      <span className={`text-large ${known ? '' : 'text-warn'}`}>
        {block.client ?? (block.process ? 'Sin cliente' : 'Sin clasificar')}
      </span>
      <span className="flex items-center gap-2 text-ink-2">
        <span
          aria-hidden
          className="size-2 rounded-full"
          style={{ backgroundColor: block.color }}
        />
        {known ? block.process : 'Tú eliges de quién es'}
      </span>
    </span>
  );
}
