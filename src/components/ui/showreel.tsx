'use client';

import { Play, X } from 'lucide-react';
import { type PointerEvent, useEffect, useRef, useState } from 'react';
import { gsap } from '@/lib/gsap';

const PORTRAIT = '(orientation: portrait)';

/** El corte que llena la pantalla: vertical si es más alta que ancha, horizontal si no. */
const cut = () => (matchMedia(PORTRAIT).matches ? '/showreel-9x16.mp4' : '/showreel-16x9.mp4');

/**
 * El botón del video y el video, que cubre la pantalla. Sin controles: un clic lo pausa y otro lo
 * sigue. Al pasar el cursor por el botón asoma una muestra en baja resolución. No se descarga nada
 * hasta entonces.
 */
export function Showreel() {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const preview = useRef<HTMLVideoElement>(null);
  const trail = useRef<HTMLDivElement>(null);
  const [previewing, setPreviewing] = useState(false);
  const [paused, setPaused] = useState(false);
  /** Ya tiene imagen: hasta entonces no se muestra, para que no aparezca de golpe. */
  const [ready, setReady] = useState(false);

  const play = () => {
    video.current?.play().catch((error: DOMException) => {
      // El navegador no lo dejó empezar solo: queda en pausa, a un clic.
      if (error.name === 'NotAllowedError') setPaused(true);
    });
  };

  const start = (from: number) => {
    if (!video.current) return;
    gsap.killTweensOf(video.current);
    video.current.volume = 1;
    video.current.src = cut();
    video.current.currentTime = from;
    play();
  };

  const open = () => {
    hidePreview();
    setPaused(false);
    setReady(false);
    dialog.current?.showModal();
    start(0);
  };

  // Se desvanece todavía abierto y se cierra al terminar: Firefox no sabe animar un diálogo que ya
  // se cerró. Mientras, el video sigue andando y su sonido baja.
  const leave = async () => {
    const { current: box } = dialog;
    if (!box || 'leaving' in box.dataset) return;
    box.dataset.leaving = '';
    setPaused(false);
    gsap.to(video.current, { volume: 0, duration: 0.5, ease: 'none' });
    await Promise.allSettled(box.getAnimations().map((animation) => animation.finished));
    box.close();
  };
  const closed = () => {
    delete dialog.current?.dataset.leaving;
    gsap.killTweensOf(video.current);
    video.current?.pause();
  };

  // Al girar el teléfono cambia al otro corte y sigue donde iba: los dos duran lo mismo.
  useEffect(() => {
    const orientation = matchMedia(PORTRAIT);
    const turn = () => {
      if (!dialog.current?.open || !video.current) return;
      const wasPaused = video.current.paused;
      start(video.current.currentTime);
      if (wasPaused) video.current.pause();
    };
    orientation.addEventListener('change', turn);
    return () => orientation.removeEventListener('change', turn);
  });

  // La muestra sigue al cursor a lo ancho del botón, un poco detrás de él.
  const follow = (event: PointerEvent<HTMLElement>, duration: number) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    gsap.to(trail.current, { x, duration, overwrite: true });
  };
  const showPreview = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    follow(event, 0);
    setPreviewing(true);
    preview.current?.play().catch(() => {});
  };
  const hidePreview = () => {
    setPreviewing(false);
    preview.current?.pause();
  };

  return (
    <div className="relative noscript:hidden">
      <button
        type="button"
        onClick={open}
        onPointerEnter={showPreview}
        onPointerMove={(event) => previewing && follow(event, 0.5)}
        onPointerLeave={hidePreview}
        className="inline-flex min-h-14 min-w-14 items-center justify-center gap-3 rounded-full border border-line-strong transition-[background-color,scale] hover:bg-raised active:scale-[0.97] sm:px-6"
      >
        <Play size={18} strokeWidth={1.5} aria-hidden />
        {/* En el teléfono es solo el icono: cabe junto al enlace y no le quita alto a Conti. */}
        <span className="max-sm:sr-only">Ver video</span>
      </button>
      {/* El contenedor lo mueve GSAP; la muestra crece con CSS. En uno solo, GSAP anula `scale`. */}
      <div
        ref={trail}
        aria-hidden
        className="pointer-events-none absolute bottom-full left-1/2 mb-3 -ml-32 w-64"
      >
        <video
          ref={preview}
          src="/showreel-preview.mp4"
          tabIndex={-1}
          muted
          loop
          playsInline
          preload="none"
          data-visible={previewing || undefined}
          className="showreel-preview aspect-video w-full rounded-[14px] border border-line-strong bg-page object-cover"
        />
      </div>
      <dialog
        ref={dialog}
        aria-label="Video de TimeTracker"
        onCancel={(event) => {
          event.preventDefault();
          leave();
        }}
        onClose={closed}
        data-lenis-prevent
        className="showreel m-0 h-dvh max-h-none w-screen max-w-none bg-page text-ink"
      >
        <button
          type="button"
          aria-label={paused ? 'Reproducir el video' : 'Pausar el video'}
          onClick={() => (video.current?.paused ? play() : video.current?.pause())}
          className="relative block size-full focus-visible:-outline-offset-4"
        >
          {/* `contain` y no `cover`: su fondo es el de la página, así que cubre sin recortar nada. */}
          {/* biome-ignore lint/a11y/useMediaCaption: no tiene voz; lo que dice está escrito en él. */}
          <video
            ref={video}
            loop
            playsInline
            preload="none"
            data-ready={ready || undefined}
            onLoadedData={() => setReady(true)}
            onPlay={() => setPaused(false)}
            // Al cerrar también se pausa, pero ahí el icono no debe asomar.
            onPause={() => dialog.current?.open && setPaused(true)}
            className="showreel-film absolute inset-0 size-full object-contain"
          />
          <span
            className={`absolute inset-0 m-auto grid size-20 place-items-center rounded-full bg-ink text-page transition-[opacity,scale] ${paused ? '' : 'scale-90 opacity-0'}`}
          >
            <Play size={28} strokeWidth={1.5} fill="currentColor" aria-hidden />
          </span>
        </button>
        <button
          type="button"
          aria-label="Cerrar el video"
          onClick={leave}
          className="showreel-close absolute grid size-12 place-items-center rounded-full bg-ink text-page transition-[background-color,scale] hover:bg-ivory active:scale-[0.97]"
        >
          <X size={20} strokeWidth={1.5} aria-hidden />
        </button>
      </dialog>
    </div>
  );
}
