import { z } from 'zod';
import { numero, registro, texto } from '@/compartido/campos';

export const ambientes = {
  auto: 'Según la hora',
  amanecer: 'Amanecer',
  mediodia: 'Mediodía',
  atardecer: 'Atardecer',
  noche: 'Noche',
  lluvia: 'Lluvia',
} as const;
export const acentos = {
  Coral: '#ff9d84',
  Mango: '#ffc27a',
  Alga: '#7fd6a0',
  Medusa: '#f59ac4',
  Lila: '#b7a6f5',
} as const;
export type Ambiente = keyof typeof ambientes;
export type Acento = keyof typeof acentos;

export const esquemaAjustes = registro('cfg', {
  name: texto,
  /** Moneda ISO de tres letras. */
  cur: z.string().default('USD'),
  /** Presupuesto mensual. 0 es sin presupuesto. */
  budget: numero,
  amb: z.enum(Object.keys(ambientes) as [Ambiente, ...Ambiente[]]).catch('auto'),
  acc: z.enum(Object.keys(acentos) as [Acento, ...Acento[]]).catch('Coral'),
  /** Libros que se quieren leer en el año. */
  bg: z.number().default(12),
  /** Compras de la tienda. */
  inv: z.array(z.string()).default([]),
  /** Puntos repartidos por atributo. */
  pt: z.record(z.string(), z.number()).default({}),
});
export type Ajustes = z.infer<typeof esquemaAjustes>;
