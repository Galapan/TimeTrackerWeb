'use client';

import { useRef } from 'react';
import { Station } from '@/components/conti/station';
import { Title } from '@/components/ui/title';
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '@/lib/gsap';

const SETTINGS = [
  {
    name: 'Dónde se instala',
    detail:
      'En cada laptop o en el servidor de Escritorio Remoto. Es el mismo programa y no pide permisos de administrador.',
  },
  {
    name: 'A qué hora registra',
    detail: 'De lunes a viernes de 8:00 a 19:00, o el horario que tú fijes.',
  },
  {
    name: 'Si alguien se levanta',
    detail:
      'A los 5 minutos sin actividad, Conti pregunta si ese tiempo se descarta, se conserva o fue una reunión.',
  },
  {
    name: 'Si se va el internet',
    detail: 'Sigue registrando y envía todo cuando vuelve la conexión.',
  },
  {
    name: 'Lo que pasa fuera',
    detail:
      'Un mensaje al bot de Telegram, «Visita a Librería Central de 10 a 12», y queda en tu día.',
  },
  {
    name: 'Quién ve qué',
    detail:
      'Cada quien ve su día; supervisión, las horas de todos; administración, también los costos.',
  },
];

/** Los ajustes del despacho. Conti se pone junto al renglón que se está leyendo o señalando. */
export function Office() {
  const list = useRef<HTMLUListElement>(null);
  const station = useRef<HTMLDivElement>(null);

  const moveTo = (row: HTMLElement) => {
    const y = row.offsetTop + row.offsetHeight / 2;
    const duration = matchMedia(MOTION_OK).matches ? 0.45 : 0;
    gsap.to(station.current, { y, duration, overwrite: true });
  };

  useGSAP(
    () => {
      const rows = gsap.utils.toArray<HTMLElement>('.setting');
      moveTo(rows[0]);
      gsap.matchMedia().add(MOTION_OK, () => {
        for (const row of rows) {
          ScrollTrigger.create({
            trigger: row,
            start: 'top 55%',
            end: 'bottom 55%',
            onToggle: ({ isActive }) => isActive && moveTo(row),
          });
        }
      });
    },
    { scope: list },
  );

  return (
    <section
      id="despacho"
      data-zone
      tabIndex={-1}
      className="relative overflow-x-clip pt-20 pb-28 lg:pt-28 lg:pb-48"
    >
      {/* El borde del marfil termina en curva. */}
      <div
        aria-hidden
        className="absolute inset-x-[-10%] top-[-9svh] z-0 h-[18svh] rounded-[50%] bg-page"
      />
      <div className="shell relative z-20">
        <Title>El despacho decide</Title>
        <ul ref={list} className="relative mt-12 border-line-strong border-t lg:mt-20">
          {SETTINGS.map(({ name, detail }) => (
            <li
              key={name}
              onPointerEnter={(event) => moveTo(event.currentTarget)}
              className="setting grid gap-2 border-line border-b py-6 pr-16 lg:grid-cols-12 lg:items-center lg:gap-6 lg:py-9 lg:pr-0"
            >
              <h3 className="text-large lg:col-span-5">{name}</h3>
              <p className="max-w-[31rem] text-ink-2 lg:col-span-5 lg:col-start-6">{detail}</p>
            </li>
          ))}
          <li aria-hidden className="absolute top-0 right-0">
            <div ref={station}>
              <Station look="-1 0" className="w-11 -translate-y-1/2 lg:w-20" />
            </div>
          </li>
        </ul>
      </div>
    </section>
  );
}
