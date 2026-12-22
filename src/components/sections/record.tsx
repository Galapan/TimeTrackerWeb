'use client';

import { Calculator, Globe, type LucideIcon, MessageCircle, Sheet } from 'lucide-react';
import { useRef } from 'react';
import { Station } from '@/components/conti/station';
import { Title } from '@/components/ui/title';
import { gsap, MOTION_OK, useGSAP } from '@/lib/gsap';

const WINDOWS: { icon: LucideIcon; title: string; time: string; log: string; place: string }[] = [
  {
    icon: Sheet,
    title: 'Balance_LC.xlsx - Excel',
    time: '9:12',
    log: 'EXCEL.EXE · Balance_LC.xlsx',
    place: 'top-[4%] left-0 lg:top-[14%] lg:left-[4%]',
  },
  {
    icon: Calculator,
    title: 'Nóminas - LIBRERIA CENTRAL',
    time: '9:26',
    log: 'NOMINAS.EXE · LIBRERIA CENTRAL',
    place: 'top-[14%] right-0 lg:top-[20%] lg:right-0',
  },
  {
    icon: MessageCircle,
    title: 'Chat del equipo',
    time: '9:31',
    log: 'CHAT.EXE · Chat del equipo',
    place: 'bottom-[14%] left-0 lg:bottom-[20%] lg:left-0',
  },
  {
    icon: Globe,
    title: 'Banca en línea - Google Chrome',
    time: '9:48',
    log: 'CHROME.EXE · banco.example',
    place: 'right-0 bottom-[4%] lg:right-[4%] lg:bottom-[13%]',
  },
];

/** Centro de un elemento dentro de `stage`, sin contar las transformaciones que ya tenga. */
function center(el: HTMLElement) {
  return { x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2 };
}

/** Las ventanas abiertas entran a Conti con el scroll y cada una deja su línea en el registro. */
export function Record() {
  const section = useRef<HTMLElement>(null);
  const station = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const windows = gsap.utils.toArray<HTMLElement>('.app-window');
        const lines = gsap.utils.toArray<HTMLElement>('.log-line');
        const conti = station.current as HTMLDivElement;
        const reach = (win: HTMLElement) => {
          const from = center(win);
          const to = center(conti);
          return { x: to.x - from.x, y: to.y - from.y };
        };

        const timeline = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: section.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
            invalidateOnRefresh: true,
          },
          // Conti mira la ventana que sigue.
          onUpdate: () => {
            const win = windows[Math.min(Math.floor(timeline.time() + 0.15), windows.length - 1)];
            const { x, y } = reach(win);
            const length = Math.hypot(x, y);
            conti.dataset.look = `${(-x / length).toFixed(1)} ${(-y / length).toFixed(1)}`;
          },
        });
        windows.forEach((win, i) => {
          timeline
            .to(
              win,
              {
                x: () => reach(win).x,
                y: () => reach(win).y,
                scale: 0.06,
                rotate: i % 2 ? 8 : -8,
                ease: 'power2.in',
                duration: 0.75,
              },
              i,
            )
            // Se pierde de vista ya dentro de él.
            .to(win, { opacity: 0, duration: 0.1 }, i + 0.66)
            .from(lines[i], { opacity: 0, left: -12, ease: 'out', duration: 0.22 }, i + 0.72);
        });
      });
    },
    { scope: section },
  );

  return (
    <section
      ref={section}
      id="registro"
      data-zone
      tabIndex={-1}
      className="relative h-[360svh] still:h-auto"
    >
      <div className="sticky top-0 z-20 h-svh overflow-clip still:relative still:h-auto">
        <div className="shell flex h-full flex-col pt-10 pb-22 lg:grid lg:grid-cols-12 lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-6 lg:py-0 lg:still:py-28">
          <div className="lg:col-span-5 lg:row-start-2">
            <Title>Tu tiempo se registra solo</Title>
            <p className="mt-3 max-w-[27rem] text-ink-2 text-lead lg:mt-8">
              Trabaja como siempre. Conti anota el programa, la ventana, el archivo y la página, y
              nadie llena hojas de tiempos.
            </p>
          </div>
          <div className="relative min-h-0 flex-1 still:min-h-96 lg:still:min-h-[34rem] lg:col-span-7 lg:col-start-6 lg:row-span-4 lg:row-start-1">
            <Station
              ref={station}
              state="listen"
              className="absolute top-1/2 left-1/2 w-[min(8rem,18svh)] -translate-1/2 sm:w-[min(14rem,30svh)] lg:w-[min(21vw,36svh)]"
            />
            {WINDOWS.map(({ icon: Icon, title, place }) => (
              <div
                key={title}
                aria-hidden
                className={`app-window absolute w-32 overflow-hidden rounded-[10px] border border-line bg-raised sm:w-52 lg:w-76 lg:rounded-[12px] ${place}`}
              >
                <div className="flex min-h-8 items-center gap-1.5 border-line border-b px-2.5 lg:min-h-11 lg:gap-2.5 lg:px-4">
                  <Icon size={16} strokeWidth={1.5} className="shrink-0 text-ink-2" />
                  <span className="truncate text-xs lg:text-[0.8125rem]">{title}</span>
                </div>
                <Unread title={title} />
              </div>
            ))}
          </div>
          <div className="lg:col-span-5 lg:row-start-3 lg:mt-[clamp(1.25rem,5svh,3rem)] lg:max-w-[30rem]">
            <p className="text-ink-3 text-sm max-lg:sr-only">Registro de una mañana</p>
            <ol className="border-line border-t font-mono text-[0.8125rem] lg:mt-3">
              {WINDOWS.map(({ time, log }) => (
                <li key={time} className="border-line border-b">
                  <span className="log-line relative flex gap-5 py-1.5 lg:py-[clamp(0.375rem,1.3svh,0.75rem)]">
                    <span className="text-ink-3">{time}</span>
                    <span className="truncate text-ink-2">{log}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

/** El contenido de la ventana, sin texto: TimeTracker nunca lo lee. */
function Unread({ title }: { title: string }) {
  const bar = 'h-1.5 rounded-full bg-line-strong lg:h-2';
  if (title.includes('Excel')) {
    return (
      <div className="grid h-14 grid-cols-4 overflow-hidden lg:h-40">
        {Array.from({ length: 20 }, (_, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: celdas fijas, sin identidad propia
            key={i}
            className="flex min-h-5 items-center border-line border-r border-b px-2 lg:min-h-8 lg:px-3"
          >
            <span className={bar} style={{ width: `${[82, 48, 60, 36, 70][(i * 7) % 5]}%` }} />
          </span>
        ))}
      </div>
    );
  }
  if (title.startsWith('Chat')) {
    return (
      <div className="flex h-14 flex-col justify-end gap-1.5 overflow-hidden p-2.5 lg:h-40 lg:gap-3 lg:p-4">
        {['w-3/5', 'w-2/5 self-end', 'w-1/2', 'w-3/5 self-end'].map((size) => (
          <span
            key={size}
            className={`h-2.5 shrink-0 rounded-[4px] bg-line-strong lg:h-6 lg:rounded-[6px] ${size}`}
          />
        ))}
      </div>
    );
  }
  return (
    <div className="flex h-14 gap-2.5 overflow-hidden p-2.5 lg:h-40 lg:gap-5 lg:p-4">
      <div className="flex w-1/4 flex-col gap-1.5 lg:gap-4">
        {[80, 60, 90, 50].map((w) => (
          <span key={w} className={bar} style={{ width: `${w}%` }} />
        ))}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 border-line border-l pl-2.5 lg:gap-4 lg:pl-5">
        {[45, 95, 70, 85, 30].map((w) => (
          <span key={w} className={bar} style={{ width: `${w}%` }} />
        ))}
      </div>
    </div>
  );
}
