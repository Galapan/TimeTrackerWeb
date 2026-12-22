import { Download as Icon } from 'lucide-react';

/** El instalador (.env.example). Mientras no haya uno publicado, el botón se ve pero no descarga. */
const URL = process.env.NEXT_PUBLIC_DOWNLOAD_URL;

export function Download({ compact, className = '' }: { compact?: boolean; className?: string }) {
  const size = compact ? 'min-h-10 gap-2 px-4 text-[0.9375rem]' : 'min-h-14 gap-3 px-6';
  const shape = `inline-flex shrink-0 items-center rounded-full border ${size} ${className}`;
  const content = (
    <>
      <Icon size={18} strokeWidth={1.5} aria-hidden />
      {compact ? 'Descargar' : 'Descargar para Windows'}
    </>
  );
  if (URL) {
    return (
      <a
        href={URL}
        className={`${shape} border-line-strong transition-[background-color,scale] hover:bg-raised active:scale-[0.97]`}
      >
        {content}
      </a>
    );
  }
  // `aria-disabled` y no `disabled`: así se puede llegar con el teclado y saber que viene pronto.
  return (
    <button
      type="button"
      aria-disabled="true"
      className={`${shape} cursor-not-allowed border-line text-ink-2`}
    >
      {content} <span className="text-ink-3 text-sm">Pronto</span>
    </button>
  );
}
