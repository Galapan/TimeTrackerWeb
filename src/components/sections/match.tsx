'use client';

import { useRef } from 'react';
import { Station } from '@/components/conti/station';
import { Title } from '@/components/ui/title';
import { gsap, MOTION_OK, useGSAP } from '@/lib/gsap';

interface Row {
  rule: string;
  /** Lo que Conti lee, partido en lo que precede a la coincidencia, la coincidencia y lo que sigue. */
  text: [before: string, match: string, after: string];
  why: string;
  mono?: boolean;
  miss?: boolean;
}

const ROWS: Row[] = [
  {
    rule: 'Carpeta',
    text: ['C:\\Datos\\', 'LIBRERIA_CENTRAL', '\\Mayo'],
    why: 'El archivo está en la carpeta del cliente',
    mono: true,
  },
  {
    rule: 'Encabezado',
    text: ['Nóminas - ', 'LIBRERIA CENTRAL', ''],
    why: 'El programa trae su nombre',
  },
  {
    rule: 'Alias',
    text: ['Balance_', 'LC', '.xlsx'],
    why: 'El alias aparece como palabra completa',
  },
  {
    rule: 'Cercanía',
    text: ['Chat, ', '2 minutos después', ''],
    why: 'A 5 minutos o menos, hereda el cliente',
  },
  {
    rule: 'No cuenta',
    text: ['CA', 'LC', 'ULO.xlsx'],
    why: 'Dentro de otra palabra no es el cliente',
    miss: true,
  },
];

/** Conti baja renglón por renglón y marca lo que le dice de qué cliente es cada ventana. */
export function Match() {
  const section = useRef<HTMLElement>(null);
  const station = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const rows = gsap.utils.toArray<HTMLElement>('.match-row');
        const middle = (row: HTMLElement) => row.offsetTop + row.offsetHeight / 2;
        const timeline = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: section.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
        rows.forEach((row, i) => {
          const mark = row.querySelector('.match-mark');
          if (i > 0) {
            timeline
              .to(
                station.current,
                {
                  y: () => middle(row) - middle(rows[0]),
                  ease: 'power2.inOut',
                  duration: 0.35,
                },
                i - 0.2,
              )
              .fromTo(row, { opacity: 0.22 }, { opacity: 1, duration: 0.25 }, i - 0.1);
          }
          timeline.fromTo(
            mark,
            { clipPath: 'inset(0% 100% 0% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.3 },
            i + 0.15,
          );
          // Dentro de otra palabra no cuenta: la marca se retira por donde llegó.
          if (ROWS[i].miss) {
            timeline.to(mark, { clipPath: 'inset(0% 0% 0% 100%)', duration: 0.25 }, i + 0.55);
          }
          timeline.from(
            row.querySelector('.match-why'),
            { opacity: 0, duration: 0.2 },
            i + (ROWS[i].miss ? 0.7 : 0.4),
          );
        });
        timeline.to({}, { duration: 0.15 });
      });
    },
    { scope: section },
  );

  return (
    <section
      ref={section}
      id="cliente"
      data-zone
      tabIndex={-1}
      className="relative h-[420svh] still:h-auto"
    >
      <div className="sticky top-0 z-20 flex min-h-svh flex-col still:relative">
        <div className="shell flex flex-1 flex-col pt-10 pb-22 lg:pt-[clamp(2.5rem,9svh,5rem)] lg:pb-24">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
            <Title className="lg:max-w-[9em]">Reconoce de qué cliente es</Title>
            <p className="max-w-[25rem] text-ink-2 text-lead">
              Prueba las reglas en este orden. Si un título nombra a dos clientes no adivina: te lo
              deja para revisar.
            </p>
          </div>
          <ol className="relative mt-5 flex flex-1 flex-col lg:mt-[clamp(1.25rem,5svh,3.5rem)]">
            {ROWS.map(({ rule, text: [before, match, after], why, mono, miss }, i) => (
              <li
                key={rule}
                className="match-row relative flex flex-1 items-center border-line border-t py-2 pl-14 lg:pl-28"
              >
                {i === 0 && (
                  <Station
                    ref={station}
                    look="1 0"
                    className="absolute top-1/2 left-0 w-9 -translate-y-1/2 lg:w-[min(4.5rem,9svh)]"
                  />
                )}
                <div className="flex flex-1 flex-col gap-0.5 lg:flex-row lg:items-center lg:gap-8">
                  <span className="text-ink-3 text-sm max-lg:sr-only lg:w-24">{rule}</span>
                  <span
                    className={`text-[min(5vw,1.25rem)] tracking-[-0.02em] sm:text-[1.75rem] lg:flex-1 lg:text-[min(2.5rem,5.4svh,2.7vw)] lg:leading-[1.15] ${mono ? 'font-mono tracking-[-0.06em] max-sm:text-[min(4.3vw,1.0625rem)]' : ''}`}
                  >
                    {before}
                    <span className="relative inline-block">
                      <span className={miss ? 'text-ink' : undefined}>{match}</span>
                      <span
                        aria-hidden
                        className={`match-mark absolute inset-x-[-0.08em] inset-y-0 bg-gold px-[0.08em] text-page ${miss ? 'still:hidden' : ''}`}
                      >
                        {match}
                      </span>
                    </span>
                    {after}
                  </span>
                  <span className="match-why text-ink-2 text-sm lg:w-52 lg:text-base">{why}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
