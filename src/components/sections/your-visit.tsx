'use client';

import { AnimatePresence, m, useInView } from 'motion/react';
import { useRef } from 'react';
import { Station } from '@/components/conti/station';
import { Download } from '@/components/ui/download';
import { Stamp } from '@/components/ui/stamp';
import { Title } from '@/components/ui/title';
import { SECTIONS, useVisit, visit } from '@/components/visit/store';
import { Strip } from '@/components/visit/strip';
import { clock } from '@/lib/format';

/** El cierre: la visita, medida y repartida por sección como una jornada, lista para confirmar. */
export function YourVisit() {
  const { seconds, confirmed } = useVisit();
  const strip = useRef<HTMLDivElement>(null);
  const visible = useInView(strip);
  const total = seconds.reduce((sum, s) => sum + s, 0);

  return (
    <section id="visita" data-zone tabIndex={-1} className="relative py-28 lg:py-40">
      <div className="shell relative z-20">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <Title className="lg:max-w-[11em]">Mientras leías, Conti llevó la cuenta</Title>
          <Station look="-0.4 1" className="w-24 self-end lg:w-[min(18vw,30svh)]" />
        </div>

        <div ref={strip} className="mt-5 lg:mt-12">
          <Strip
            seconds={seconds}
            full
            smooth={visible}
            gap={3}
            className="h-12 rounded-[10px] lg:h-20"
          />
        </div>

        <ol className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 lg:mt-8 lg:grid-cols-9 lg:gap-x-4">
          {SECTIONS.map(({ id, name, color }, i) => (
            <li key={id} className={seconds[i] > 0 ? '' : 'text-ink-3'}>
              <span className="flex items-center gap-2 text-sm">
                <span
                  aria-hidden
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: color }}
                />
                {name}
              </span>
              <span className="pl-4 font-mono text-[0.8125rem] text-ink-2">
                {clock(seconds[i])}
              </span>
            </li>
          ))}
        </ol>

        <div
          data-zone
          className="mt-12 flex flex-col gap-14 lg:mt-20 lg:flex-row lg:items-end lg:justify-between"
        >
          <div>
            <div className="flex items-center gap-4 lg:gap-7">
              <Station
                state={confirmed ? 'happy' : 'idle'}
                look={confirmed ? undefined : '1 0'}
                arrive={0.72}
                className="w-14 lg:w-28"
              />
              <p className="text-title tabular-nums">{clock(total)}</p>
              <AnimatePresence initial={false} mode="popLayout">
                {confirmed ? (
                  <Stamp key="sello">Confirmada</Stamp>
                ) : (
                  <m.button
                    key="confirmar"
                    type="button"
                    exit={{ opacity: 0, scale: 0.97 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ type: 'spring', bounce: 0, duration: 0.2 }}
                    onClick={() => visit.set({ confirmed: true })}
                    className="min-h-12 rounded-full border border-line-strong px-6 transition-colors hover:bg-raised"
                  >
                    Confirmar
                  </m.button>
                )}
              </AnimatePresence>
            </div>
            <p className="mt-4 max-w-[27rem] text-ink-3 text-sm">
              Se midió solo en esta pestaña. No se guarda ni se envía, y al recargar empieza de
              cero.
            </p>
          </div>
          <div className="max-w-[24rem]">
            <p className="mb-6 text-large">
              Así se cierra un día en tu despacho, sin hojas de tiempos
            </p>
            <Download />
          </div>
        </div>
      </div>
    </section>
  );
}
