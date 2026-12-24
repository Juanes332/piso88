import { z } from 'zod';
import { registro, texto } from '@/compartido/campos';
import type { Dia } from '@/compartido/fechas';

export const esquemaMenu = registro('comida', { d: z.string(), des: texto, alm: texto, cen: texto });
export type Menu = z.infer<typeof esquemaMenu>;

export const idMenu = (d: Dia) => `me${d}`;
export const comidas = [
  ['des', 'Desayuno'],
  ['alm', 'Almuerzo'],
  ['cen', 'Cena'],
] as const;
export type Comida = (typeof comidas)[number][0];
