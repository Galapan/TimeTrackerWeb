'use client';

import { useRef } from 'react';
import { Station } from '@/components/conti/station';
import { Title } from '@/components/ui/title';
import { CLIENTS, MONTH } from '@/lib/data';
import { hm, money } from '@/lib/format';
import { gsap, MOTION_OK, useGSAP } from '@/lib/gsap';

/** Dónde está el cero de la gráfica, en % del ancho: a su izquierda, las pérdidas. */
const ZERO = 20;
const TOP = Math.max(...CLIENTS.map((c) => c.margin));
const barWidth = (margin: number) => (Math.abs(margin) / TOP) * (100 - ZERO);

/** El margen de cada cliente a los lados del cero. El único que pierde, en rojo y con Conti al lado. */
export function Profit() {
  const section = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        for (const bar of gsap.utils.toArray<HTMLElement>('.margin-bar')) {
          gsap.from(bar, {
            scaleX: 0,
            duration: 0.9,
            scrollTrigger: { trigger: bar, start: 'top 86%', once: true },
          });
        }
      });
    },
    { scope: section },
  );

  return (
    <section
      ref={section}
      id="rentabilidad"
      data-zone
      tabIndex={-1}
      className="relative py-28 lg:py-48"
    >
      <div className="shell">
        <div className="relative z-20 grid gap-8 lg:grid-cols-12 lg:gap-6">
          <Title className="lg:col-span-8">Y sabes cuánto deja cada cliente</Title>
          <Station
            look="-0.6 0.9"
            className="w-40 lg:absolute lg:top-0 lg:right-0 lg:w-[min(20vw,18rem)]"
          />
          <p className="max-w-[27rem] text-ink-2 text-lead lg:col-span-6">
            Cruza las horas confirmadas con el costo de tu equipo y lo que cobras. Los costos y los
            márgenes solo los ve la administración.
          </p>
        </div>

        <table className="relative z-20 mt-16 w-full border-line-strong border-b lg:mt-28">
          <caption className="pb-4 text-left text-ink-3 text-sm">
            Margen por cliente en un mes. Datos de ejemplo
          </caption>
          <thead className="sr-only">
            <tr>
              <th scope="col">Cliente</th>
              <th scope="col">Gráfica</th>
              <th scope="col">Margen</th>
            </tr>
          </thead>
          <tbody>
            {CLIENTS.map(({ name, minutes, income, margin }) => {
              const loses = margin < 0;
              return (
                <tr
                  key={name}
                  data-zone={loses || undefined}
                  className="grid grid-cols-[1fr_auto] items-center border-line border-t py-4 lg:grid-cols-[17rem_1fr_13rem] lg:gap-x-6 lg:py-0"
                >
                  <th scope="row" className="text-left font-normal">
                    <span className="block text-large">{name}</span>
                    <span className="block text-ink-3 text-sm">{hm(minutes)} horas</span>
                  </th>
                  <td className="relative col-span-2 mt-3 h-10 max-lg:row-start-2 lg:col-span-1 lg:mt-0 lg:h-28">
                    <span
                      aria-hidden
                      className="absolute inset-y-0 w-px bg-line-strong"
                      style={{ left: `${ZERO}%` }}
                    />
                    <span
                      aria-hidden
                      className={`margin-bar absolute inset-y-0 my-auto h-10 lg:h-14 ${
                        loses ? 'origin-right bg-negative' : 'origin-left bg-ink'
                      }`}
                      style={{
                        width: `${barWidth(margin)}%`,
                        ...(loses ? { right: `${100 - ZERO}%` } : { left: `${ZERO}%` }),
                      }}
                    />
                    {loses && (
                      <div
                        className="absolute inset-y-0 flex items-center gap-4 lg:gap-6"
                        style={{ left: `calc(${ZERO}% + 1.75rem)` }}
                      >
                        <Station
                          state="alert"
                          look="-1 0"
                          arrive={0.66}
                          className="w-10 shrink-0 lg:w-16"
                        />
                        <p className="text-ink-2 text-sm lg:text-base">
                          Más horas que nadie y paga menos de lo que cuesta
                        </p>
                      </div>
                    )}
                  </td>
                  <td
                    className={`text-right font-mono tabular-nums ${loses ? 'text-negative' : ''}`}
                  >
                    <span className="block text-lg lg:text-2xl">{money(margin)}</span>
                    <span className="block text-ink-3 text-sm">
                      {((margin / income) * 100).toFixed(1).replace('-', '−')}%
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="grid grid-cols-[1fr_auto] items-baseline border-line-strong border-t py-6 lg:py-8">
              <th scope="row" className="text-left font-normal">
                <span className="block text-large">Todo el despacho</span>
                <span className="flex flex-wrap gap-x-5 text-ink-3 text-sm">
                  <span>Ingreso {money(MONTH.income)}</span>
                  <span>Costo {money(MONTH.cost)}</span>
                </span>
              </th>
              <td className="text-right font-mono text-xl tabular-nums sm:text-2xl lg:text-[2.5rem]">
                {money(MONTH.margin)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
