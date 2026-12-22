'use client';

import { ArrowRight } from 'lucide-react';
import { useInView } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { AuraState } from '@/components/conti/aura-cristal';
import { Station } from '@/components/conti/station';
import { Title } from '@/components/ui/title';
import { CLIENTS, MONTH } from '@/lib/data';
import { hm, money } from '@/lib/format';

const [first, second] = CLIENTS;
const losing = CLIENTS[CLIENTS.length - 1];

const QUESTIONS = [
  {
    ask: '¿A quién le estamos cobrando de menos?',
    answer: `A ${losing.name}. Paga ${money(losing.income)} y sus ${hm(losing.minutes)} horas costaron ${money(losing.cost)}.`,
  },
  {
    ask: '¿En quién se nos fue el mes?',
    answer: `En ${losing.name}, con ${hm(losing.minutes)} de ${hm(MONTH.minutes)}. Después van ${first.name} con ${hm(first.minutes)} y ${second.name} con ${hm(second.minutes)}.`,
  },
  {
    ask: '¿Cuánto tomaron las declaraciones?',
    answer:
      '31:15 en todo el mes: 14:00 de Librería Central, 10:15 de Florería Jazmín y 7:00 de Imprenta Rápida.',
  },
];

const THINK_MS = 700;
const WORD_MS = 30;

/** Conti escucha la pregunta, la piensa y la contesta. La primera se hace sola al llegar. */
export function Ask() {
  const section = useRef<HTMLElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const seen = useInView(section, { amount: 0.5, once: true });
  const [chosen, setChosen] = useState<number | null>(null);
  const [mood, setMood] = useState<AuraState>('idle');
  /** La pregunta que Conti ya terminó de pensar. */
  const [thought, setThought] = useState<number | null>(null);
  const asked = chosen ?? (seen ? 0 : null);

  useEffect(() => {
    if (asked === null) return;
    const words = QUESTIONS[asked].answer.split(' ').length;
    const steps: [AuraState, number][] = [
      ['listen', 0],
      ['think', 200],
      ['talk', THINK_MS],
      ['idle', THINK_MS + words * WORD_MS + 400],
    ];
    const timers = steps.map(([next, at]) => setTimeout(() => setMood(next), at));
    timers.push(setTimeout(() => setThought(asked), THINK_MS));
    return () => {
      for (const timer of timers) clearTimeout(timer);
    };
  }, [asked]);

  const choose = (i: number) => {
    if (i === asked) return;
    // El punto sale de donde se ve ahora, aunque todavía venga en camino.
    const from = dot.current?.getBoundingClientRect().top;
    flushSync(() => {
      setChosen(i);
      setThought(null);
    });
    if (from === undefined || !dot.current) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const y = from - dot.current.getBoundingClientRect().top;
    dot.current.animate([{ transform: `translateY(${y}px)` }, { transform: 'none' }], {
      duration: 400,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    });
  };

  const answering = asked !== null && thought === asked;

  return (
    <section
      ref={section}
      id="conti"
      data-zone
      tabIndex={-1}
      className="relative py-28 lg:flex lg:min-h-svh lg:items-center lg:py-32"
    >
      <div className="shell grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-6">
        <Station
          state={mood}
          look={mood === 'think' ? undefined : '0.8 0'}
          className="w-52 justify-self-center lg:col-span-5 lg:w-[min(32vw,56svh,38rem)] lg:justify-self-start"
        />
        <div className="relative z-20 lg:col-span-6 lg:col-start-7">
          <Title>Pregúntale a Conti</Title>
          <p className="mt-5 max-w-[30rem] text-ink-2 text-lead lg:mt-7">
            Busca en los reportes del despacho y contesta solo con lo que tu rol puede ver.
          </p>
          <ul className="mt-8 border-line border-t lg:mt-10">
            {QUESTIONS.map(({ ask }, i) => (
              <li key={ask} className="border-line border-b">
                <button
                  type="button"
                  aria-pressed={i === asked}
                  onClick={() => choose(i)}
                  className="group flex min-h-14 w-full items-center gap-4 py-3 text-left text-ink-2 transition-[color,opacity] hover:text-ink active:opacity-60 aria-pressed:text-ink"
                >
                  <span className="relative grid size-2 place-items-center">
                    {i === asked && (
                      <span ref={dot} className="absolute size-2 rounded-full bg-gold" />
                    )}
                  </span>
                  <span className="flex-1">{ask}</span>
                  <ArrowRight
                    size={18}
                    strokeWidth={1.5}
                    aria-hidden
                    className="text-ink-3 transition-[translate,color] group-hover:translate-x-1 group-hover:text-ink"
                  />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-8 grid max-w-[34rem] text-large *:[grid-area:1/1] lg:mt-10">
            {/* Reservan el alto de la respuesta más larga: al contestar no se mueve nada. */}
            {QUESTIONS.map(({ answer }) => (
              <p key={answer} aria-hidden className="invisible">
                {answer}
              </p>
            ))}
            <div aria-live="polite">
              {answering ? (
                <p key={asked}>
                  {QUESTIONS[asked].answer.split(' ').map((word, i) => (
                    <span
                      // biome-ignore lint/suspicious/noArrayIndexKey: las palabras no cambian de orden
                      key={i}
                      className="spoken"
                      style={{ animationDelay: `${i * WORD_MS}ms` }}
                    >
                      {word}{' '}
                    </span>
                  ))}
                </p>
              ) : (
                asked !== null && <p className="text-ink-3">Revisando los reportes</p>
              )}
            </div>
          </div>
          <p className="mt-6 max-w-[34rem] text-ink-3 text-sm">
            La IA es opcional y el despacho elige el proveedor. Conti sugiere, pero no guarda nada
            por su cuenta.
          </p>
        </div>
      </div>
    </section>
  );
}
