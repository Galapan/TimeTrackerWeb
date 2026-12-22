import { ArrowDown } from 'lucide-react';

/**
 * Enlace principal de la página. El círculo es del azul de Conti; al pasar, su flecha sale por
 * abajo y entra otra detrás.
 */
export function Action({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className="group inline-flex min-h-14 shrink-0 items-center gap-5 rounded-full bg-ink py-2 pr-2 pl-7 font-medium text-page transition-[scale,background-color] hover:bg-ivory active:scale-[0.97]"
    >
      {children}
      <span className="grid size-10 overflow-hidden rounded-full bg-navy text-ivory">
        <span className="grid place-items-center transition-transform duration-300 [grid-area:1/1] motion-safe:group-hover:translate-y-full">
          <ArrowDown size={18} strokeWidth={1.5} aria-hidden />
        </span>
        <span className="-translate-y-full grid place-items-center transition-transform duration-300 [grid-area:1/1] motion-safe:group-hover:translate-0">
          <ArrowDown size={18} strokeWidth={1.5} aria-hidden />
        </span>
      </span>
    </a>
  );
}
