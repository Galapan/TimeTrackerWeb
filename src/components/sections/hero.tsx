import { Station } from '@/components/conti/station';
import { Action } from '@/components/ui/action';
import { Download } from '@/components/ui/download';
import { Showreel } from '@/components/ui/showreel';

export function Hero() {
  return (
    <section id="inicio" data-zone tabIndex={-1} className="relative overflow-x-clip">
      <div className="shell relative grid min-h-svh grid-rows-[auto_1fr] pt-[5.25rem] split:grid-rows-1 lg:items-center lg:pt-24 lg:pb-28">
        <div className="relative z-20">
          <h1 className="text-display">
            <span className="hero-line">
              <span>Conti lleva</span>
            </span>{' '}
            <span className="hero-line">
              <span>la cuenta</span>
            </span>
          </h1>
          <div className="hero-rest">
            <p className="mt-5 max-w-[27rem] text-ink-2 text-lead lg:mt-9">
              TimeTracker registra en qué trabaja tu despacho contable en Windows, reconoce de qué
              cliente es y te dice cuánto deja cada uno.
            </p>
            {/* En dos columnas, los botones que no caben bajan de línea antes de tocar a Conti. */}
            <div className="mt-6 flex flex-wrap gap-3 split:max-w-[calc(100%-var(--conti-hero)-1.5rem)] lg:mt-10">
              <Action href="#registro">Ver cómo funciona</Action>
              <Showreel />
              <Download className="max-lg:hidden" />
            </div>
          </div>
        </div>
        {/* En una columna, Conti ocupa lo que deja el texto y asoma por abajo con los ojos a la vista. */}
        <div className="@container-size mt-9 flex min-h-20 flex-col split:contents">
          <Station className="m-auto w-[clamp(8rem,(100cqh-1rem)/0.585,84vw)] shrink-0 split:absolute split:top-1/2 split:right-10 split:w-(--conti-hero) split:-translate-y-1/2">
            {/* El dibujo fijo mide la esfera y su borde: 124 de 120 unidades. */}
            {/* biome-ignore lint/performance/noImgElement: un SVG de 2 KB no gana nada con next/image. */}
            <img
              src="/conti.svg"
              alt=""
              width={124}
              height={124}
              className="conti-still -m-[1.667%] w-[103.333%] max-w-none"
            />
          </Station>
        </div>
      </div>
    </section>
  );
}
