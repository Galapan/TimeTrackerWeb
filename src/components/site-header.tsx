import { Download } from '@/components/ui/download';

const LINKS = [
  { href: '#registro', label: 'Cómo funciona' },
  { href: '#rentabilidad', label: 'Rentabilidad' },
  { href: '#privacidad', label: 'Privacidad' },
];

/** Encabezado de la portada. Se queda arriba: al avanzar, la barra de la visita lleva el índice. */
export function SiteHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <div className="shell flex min-h-20 items-center justify-between gap-8 md:min-h-24">
        <a href="#inicio" className="font-medium text-xl tracking-[-0.02em]">
          TimeTracker
        </a>
        <nav aria-label="Principal" className="flex items-center gap-8 text-[0.9375rem]">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="py-2 text-ink-2 transition-colors hover:text-ink max-lg:hidden"
            >
              {link.label}
            </a>
          ))}
          <Download compact className="lg:hidden" />
        </nav>
      </div>
    </header>
  );
}
