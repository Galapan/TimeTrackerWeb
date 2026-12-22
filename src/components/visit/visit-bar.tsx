'use client';

import { List, Pause, Play } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { clock } from '@/lib/format';
import { SECTIONS, useVisit, visit } from './store';
import { Strip } from './strip';

/** Lleva la cuenta de la visita: qué sección se ve y cuánto tiempo. Oculta la pestaña, no suma. */
function useVisitClock() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          // El pie es parte de la última sección.
          const i = SECTIONS.findIndex((s) => s.id === entry.target.id);
          visit.set({ current: i < 0 ? SECTIONS.length - 1 : i });
        }
      },
      // La sección que cruza el centro de la ventana.
      { rootMargin: '-50% 0px' },
    );
    for (const section of document.querySelectorAll('main > section, footer')) {
      observer.observe(section);
    }
    const timer = setInterval(() => {
      if (!document.hidden) visit.tick();
    }, 1000);
    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  }, []);
}

const iconButton =
  'grid size-10 place-items-center rounded-[10px] text-ink-2 transition-[background-color,color,scale] hover:bg-raised-hover hover:text-ink active:scale-[0.97]';

/**
 * El panel del agente, aplicado a la visita: qué se ve ahora, cuánto tiempo lleva y el índice de
 * la página. En pausa deja de contar y Conti se duerme. Al llegar a "Tu visita" se retira: ahí la
 * barra se ve completa.
 */
export function VisitBar() {
  useVisitClock();
  const { current, seconds, paused } = useVisit();
  const index = useRef<HTMLElement>(null);
  const section = SECTIONS[current];

  return (
    <>
      <div
        id="barra"
        data-home={section.id === 'inicio' || undefined}
        data-away={section.id === 'visita' || undefined}
        className="visit-bar group fixed inset-x-4 bottom-4 z-30 mx-auto flex min-h-14 max-w-[27rem] items-center gap-2.5 rounded-[18px] border border-line bg-raised p-2 pl-2.5"
      >
        {/* Aquí se acomoda Conti cuando su sección ya pasó; mientras, un punto dice si cuenta. */}
        <span data-perch aria-hidden className="grid size-9 shrink-0 place-items-center">
          <span
            className={`size-2 rounded-full transition-[background-color,opacity] group-data-perched:opacity-0 ${paused ? 'bg-ink-3' : 'bg-gold'}`}
          />
        </span>
        <p className="flex min-w-[8.25rem] items-baseline justify-between gap-3 text-sm">
          <span className="font-medium">{paused ? 'En pausa' : section.name}</span>
          <span className="font-mono text-[0.8125rem] text-ink-2">{clock(seconds[current])}</span>
        </p>
        <Strip seconds={seconds} className="h-1.5 min-w-0 flex-1 rounded-full" />
        <div className="flex">
          <button
            type="button"
            aria-label={paused ? 'Reanudar la medición' : 'Pausar la medición'}
            onClick={() => visit.set({ paused: !paused })}
            className={iconButton}
          >
            {paused ? (
              <Play size={18} strokeWidth={1.5} aria-hidden />
            ) : (
              <Pause size={18} strokeWidth={1.5} aria-hidden />
            )}
          </button>
          <button
            type="button"
            aria-label="Índice de la página"
            popoverTarget="indice"
            className={iconButton}
          >
            <List size={18} strokeWidth={1.5} aria-hidden />
          </button>
        </div>
      </div>

      <nav
        ref={index}
        id="indice"
        popover="auto"
        aria-label="Secciones de la página"
        data-lenis-prevent
        className="index-panel max-h-[calc(100svh-6.5rem)] w-[calc(100vw-2rem)] max-w-[27rem] rounded-[18px] border border-line bg-raised p-2 text-ink"
      >
        <ol>
          {SECTIONS.map((s, i) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={i === current ? 'true' : undefined}
                onClick={() => index.current?.hidePopover()}
                className="flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-ink-2 transition-colors hover:bg-raised-hover hover:text-ink active:bg-line-strong aria-current:font-medium aria-current:text-ink"
              >
                <span
                  aria-hidden
                  className="size-2 rounded-full"
                  style={{ backgroundColor: s.color }}
                />
                <span className="flex-1">{s.name}</span>
                <span className="font-mono text-[0.8125rem]">{clock(seconds[i])}</span>
              </a>
            </li>
          ))}
        </ol>
        <p className="mt-2 border-line border-t px-3 pt-3 pb-2 text-ink-3 text-sm">
          Así mide TimeTracker una jornada. Aquí solo cuenta tu visita, en esta pestaña: no se
          guarda ni se envía.
        </p>
      </nav>
    </>
  );
}
