'use client';

import { useRef } from 'react';
import { Station } from '@/components/conti/station';
import { Title } from '@/components/ui/title';
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '@/lib/gsap';

const SEES = [
  { what: 'El programa', sample: 'EXCEL.EXE' },
  { what: 'El título de la ventana', sample: 'Balance_LC.xlsx - Excel' },
  { what: 'La ruta del archivo', sample: 'C:\\Datos\\LIBRERIA_CENTRAL' },
  { what: 'La dirección de la página', sample: 'banco.example' },
];
const NEVER = [
  'Capturas de pantalla',
  'Lo que tecleas',
  'Lo que dicen tus archivos',
  'Tus correos y mensajes',
  'Lo que llenas en un formulario',
];

/**
 * Conti ve cuatro cosas con los ojos abiertos. Después los cierra, el marfil de sus ojos inunda la
 * página desde él, y lo que sigue es lo que nunca ve.
 */
export function Privacy() {
  const section = useRef<HTMLElement>(null);
  const flood = useRef<HTMLDivElement>(null);
  const pause = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const paint = (progress: number) => {
          const box = (pause.current as HTMLDivElement).getBoundingClientRect();
          const x = box.left + box.width / 2;
          const y = box.top + box.height / 2;
          const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
          const radius = progress * reach;
          gsap.set(flood.current, { clipPath: `circle(${radius}px at ${x}px ${y}px)` });
        };
        paint(0);
        ScrollTrigger.create({
          trigger: pause.current,
          start: 'center 56%',
          end: 'center 18%',
          onUpdate: ({ progress }) => paint(progress ** 1.6),
          onRefresh: ({ progress }) => paint(progress ** 1.6),
        });
        for (const line of gsap.utils.toArray<HTMLElement>('.never span')) {
          gsap.fromTo(
            line,
            { backgroundSize: '0% 0.07em', color: 'rgb(15 27 45 / 1)' },
            {
              backgroundSize: '100% 0.07em',
              color: 'rgb(15 27 45 / 0.6)',
              ease: 'none',
              scrollTrigger: { trigger: line, start: 'top 72%', end: 'top 48%', scrub: true },
            },
          );
        }
      });
    },
    { scope: section },
  );

  return (
    <section ref={section} id="privacidad" data-zone tabIndex={-1} className="relative">
      <div className="absolute inset-0 z-0 still:hidden">
        <div className="sticky top-0 h-svh">
          <div ref={flood} className="h-full bg-ivory" />
        </div>
      </div>

      <div className="shell relative z-20 grid gap-10 py-28 lg:min-h-svh lg:grid-cols-12 lg:items-center lg:gap-6">
        <div className="lg:col-span-6">
          <Title>Lo que ve</Title>
          <p className="mt-5 max-w-[26rem] text-ink-2 text-lead lg:mt-7">
            Cuatro datos de la ventana que tienes al frente. Con eso basta para saber de qué cliente
            es.
          </p>
          <Station look="1 0.2" className="mt-10 w-40 lg:mt-14 lg:w-52" />
        </div>
        <dl className="border-line border-t lg:col-span-6">
          {SEES.map(({ what, sample }) => (
            <div key={what} className="border-line border-b py-5 lg:py-7">
              <dt className="text-large">{what}</dt>
              <dd className="mt-1 font-mono text-[0.8125rem] text-ink-2">{sample}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div data-zone className="grid h-[110svh] place-items-center still:hidden">
        <div ref={pause}>
          <Station eyes="closed" arrive={0.05} className="w-52 lg:w-[min(30vw,46svh)]" />
        </div>
      </div>

      <div data-zone className="relative text-navy [--focus:var(--color-navy)] still:bg-ivory">
        <div className="shell relative z-20 pt-12 pb-32 lg:pt-20 lg:pb-52">
          <div className="flex items-end justify-between gap-6">
            <Title>Y lo que nunca ve</Title>
            <Station eyes="closed" arrive={0.4} className="w-20 shrink-0 lg:w-44" />
          </div>
          <ul className="never mt-12 border-navy/15 border-b text-[clamp(2rem,1rem+4.4vw,5rem)] leading-[1.08] tracking-[-0.035em] lg:mt-20">
            {NEVER.map((item) => (
              <li key={item} className="border-navy/15 border-t py-5 lg:py-7">
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-10 max-w-[46rem] text-large lg:mt-16">
            Empieza en pausa y no registra nada hasta que la persona acepta el aviso de privacidad.
            Fuera del horario no lee ninguna ventana. A los 90 días borra el detalle y conserva solo
            las horas.
          </p>
        </div>
      </div>
    </section>
  );
}
