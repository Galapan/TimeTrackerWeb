const pad = (n: number) => String(n).padStart(2, '0');

/** Segundos como "0:42" o "1:05:09", para el reloj de la visita. */
export function clock(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = pad(seconds % 60);
  return h > 0 ? `${h}:${pad(m)}:${s}` : `${m}:${s}`;
}

/** Minutos como "1:05", el formato de horas del producto. */
export function hm(minutes: number) {
  return `${Math.floor(minutes / 60)}:${pad(minutes % 60)}`;
}

const pesos = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  maximumFractionDigits: 0,
});

/** Dinero como "$8,400", con el signo menos tipográfico en las pérdidas. */
export function money(amount: number) {
  return pesos.format(amount).replace('-', '−');
}
