import { z } from 'zod';
import { numero, registro, texto } from '@/compartido/campos';

export const categorias = ['Comida', 'Casa', 'Transporte', 'Salud', 'Ocio', 'Otros', 'Ingreso'] as const;
export type Categoria = (typeof categorias)[number];

export const esquemaMovimiento = registro('gasto', {
  d: z.string(),
  c: z.enum(categorias).catch('Otros'),
  /** Monto. */ n: numero,
  /** Concepto. */ s: texto,
});
export const esquemaFijo = registro('fijo', {
  t: z.string(),
  n: numero,
  /** Día de cobro. */ day: z.number().default(1),
});
export const esquemaAhorro = registro('ahorro', {
  t: z.string(),
  /** Meta. */ n: numero,
  /** Lo que lleva. */ k: numero,
});
export type Movimiento = z.infer<typeof esquemaMovimiento>;
export type Fijo = z.infer<typeof esquemaFijo>;
export type Ahorro = z.infer<typeof esquemaAhorro>;

export const colorCategoria: Record<Categoria, string> = {
  Ingreso: '#7fd6a0',
  Comida: '#ff9d84',
  Casa: '#4fc4c0',
  Transporte: '#e6d06a',
  Salud: '#ee86b7',
  Ocio: '#8f6cf0',
  Otros: '#8f8dad',
};
export const monedas = ['COP', 'MXN', 'USD', 'EUR', 'ARS', 'CLP', 'PEN'] as const;
const region: Record<string, string> = {
  COP: 'es-CO',
  ARS: 'es-AR',
  CLP: 'es-CL',
  PEN: 'es-PE',
  EUR: 'es-ES',
};
export function monedaLocal(
  zona = Intl.DateTimeFormat().resolvedOptions().timeZone,
): (typeof monedas)[number] {
  if (/Bogota/.test(zona)) return 'COP';
  if (/Mexico|Tijuana|Monterrey/.test(zona)) return 'MXN';
  if (/Madrid|Canary/.test(zona)) return 'EUR';
  if (/Argentina|Buenos/.test(zona)) return 'ARS';
  if (/Santiago/.test(zona)) return 'CLP';
  return /Lima/.test(zona) ? 'PEN' : 'USD';
}
export function dinero(n: number, moneda: string): string {
  try {
    return new Intl.NumberFormat(region[moneda] ?? 'es-MX', {
      style: 'currency',
      currency: moneda,
      currencyDisplay: 'narrowSymbol',
      maximumFractionDigits: ['COP', 'CLP', 'ARS'].includes(moneda) ? 0 : 2,
      minimumFractionDigits: 0,
    }).format(n);
  } catch {
    return String(n);
  }
}
/** Lee «20 mil», «1.250.000», «12,50» o «1,234.5». Lo que no se entiende es 0. */
export function leerMonto(s: string): number {
  const mil = /mil\b/i.test(s);
  let n = s.replace(/[^\d.,]/g, '');
  if (/^\d{1,3}([.,]\d{3})+$/.test(n)) n = n.replace(/[.,]/g, '');
  else {
    const i = Math.max(n.lastIndexOf('.'), n.lastIndexOf(','));
    if (i >= 0) n = `${n.slice(0, i).replace(/[.,]/g, '')}.${n.slice(i + 1)}`;
  }
  return (Number.parseFloat(n) || 0) * (mil ? 1000 : 1);
}
