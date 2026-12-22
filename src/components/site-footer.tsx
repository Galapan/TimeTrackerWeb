import { Station } from '@/components/conti/station';

/** El nombre a todo lo ancho, con Conti dormido como punto de la i. */
export function SiteFooter() {
  return (
    <footer className="relative overflow-x-clip pt-24 pb-6 lg:pt-32 lg:pb-8">
      <div className="shell relative z-20">
        <div data-zone aria-hidden className="wordmark whitespace-nowrap font-medium">
          T
          <span className="relative ml-[0.05em] inline-block">
            ı
            <Station
              state="sleep"
              className="absolute top-[0.055em] left-1/2 w-[0.22em] -translate-x-1/2"
            />
          </span>
          meTracker
        </div>
        <div className="mt-8 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3 text-sm lg:mt-12">
          <p className="text-ink-2">Fuera de horario, Conti no mira</p>
          <nav aria-label="Pie de página" className="flex gap-8">
            <a href="#inicio" className="py-2 text-ink-2 transition-colors hover:text-ink">
              Volver al inicio
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
