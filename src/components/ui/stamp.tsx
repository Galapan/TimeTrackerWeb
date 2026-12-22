import { Check } from 'lucide-react';
import { m } from 'motion/react';

/** El sello del producto al confirmar un día. Cae sobre la página, no aparece. */
export function Stamp({ children }: { children: string }) {
  return (
    <m.span
      initial={{ opacity: 0, scale: 1.3, rotate: -9 }}
      animate={{ opacity: 1, scale: 1, rotate: -3 }}
      transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
      className="flex items-center gap-2 rounded-[10px] border-2 border-gold px-4 py-2 font-medium text-gold lg:text-xl"
    >
      <Check size={18} strokeWidth={1.5} aria-hidden />
      {children}
    </m.span>
  );
}
