// Datos de ejemplo, inventados para esta página: un despacho pequeño y sus clientes.

const NOMINA = '#2563eb';
const DECLARACIONES = '#dc2626';
const FACTURACION = '#16a34a';
const ASESORIA = '#0d9488';
const CORREO = '#9333ea';

export interface Block {
  /** Sin cliente, es un bloque que TimeTracker no reconoció. */
  client?: string;
  process?: string;
  minutes: number;
  color: string;
}

/** Un día de un contador, de mayor a menor tiempo, como lo ordena la revisión. */
export const DAY: Block[] = [
  { client: 'Librería Central', process: 'Declaraciones', minutes: 75, color: DECLARACIONES },
  { client: 'Lavandería Sol', process: 'Nómina', minutes: 60, color: NOMINA },
  { client: 'Florería Jazmín', process: 'Asesoría', minutes: 50, color: ASESORIA },
  { client: 'Imprenta Rápida', process: 'Declaraciones', minutes: 45, color: DECLARACIONES },
  { client: 'Lavandería Sol', process: 'Facturación', minutes: 40, color: FACTURACION },
  { client: 'Zapatería León', process: 'Nómina', minutes: 30, color: NOMINA },
  { minutes: 25, color: '#85858b' },
  { client: 'Librería Central', process: 'Asesoría', minutes: 20, color: ASESORIA },
  { process: 'Correo', minutes: 15, color: CORREO },
  { client: 'Florería Jazmín', process: 'Facturación', minutes: 15, color: FACTURACION },
];
export const WORKDAY = 8 * 60;

/** Lo que cuesta una hora del equipo. */
const HOUR = 320;

/** Un mes de cada cliente, del que más deja al que pierde. */
export const CLIENTS = [
  { name: 'Librería Central', minutes: 2100, income: 19600 },
  { name: 'Florería Jazmín', minutes: 1350, income: 14500 },
  { name: 'Imprenta Rápida', minutes: 1095, income: 11000 },
  { name: 'Zapatería León', minutes: 585, income: 5900 },
  { name: 'Lavandería Sol', minutes: 2490, income: 11200 },
].map((client) => {
  const cost = (client.minutes / 60) * HOUR;
  return { ...client, cost, margin: client.income - cost };
});

const sum = (key: 'minutes' | 'income' | 'cost' | 'margin') =>
  CLIENTS.reduce((total, client) => total + client[key], 0);

export const MONTH = {
  minutes: sum('minutes'),
  income: sum('income'),
  cost: sum('cost'),
  margin: sum('margin'),
};
