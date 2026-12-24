import { z } from 'zod';
import { numero, registro, si, texto } from '@/compartido/campos';
import type { Dia } from '@/compartido/fechas';

export const animos = [
  { nombre: 'Fatal', color: '#7f8fd0' },
  { nombre: 'Bajo', color: '#6fb8d6' },
  { nombre: 'Normal', color: '#8fd6a4' },
  { nombre: 'Bien', color: '#ffc98c' },
  { nombre: 'Genial', color: '#ff9fb0' },
] as const;

/** Lo que pasó un día. El avance de cada hábito va en claves `h_<id>`; léelo con `avance`. */
export const esquemaJornada = registro('dia', {
  d: z.string(),
  water: numero,
  /** Índice de `animos`. */ mood: z.number().optional(),
  sleep: numero,
  note: texto,
  /** Tres cosas buenas. */ gr: texto,
  /** Minutos de enfoque. */ foc: numero,
  /** Páginas leídas. */ pg: numero,
  /** Recompensa de la misión diaria recibida. */ mz: si,
  /** La canción del día. */ so: z.object({ t: z.string(), a: texto, l: texto }).optional(),
}).catchall(z.unknown());
export type Jornada = z.infer<typeof esquemaJornada>;

export const idJornada = (d: Dia) => `d${d}`;
export const jornadaVacia = (d: Dia): Jornada => esquemaJornada.parse({ id: idJornada(d), kind: 'dia', d });
export const avance = (j: Jornada, habito: string) => Number(j[`h_${habito}`]) || 0;
export const tieneVida = (j: Jornada) =>
  !!(j.water || j.mood !== undefined || j.note) ||
  Object.keys(j).some((k) => k.startsWith('h_') && Number(j[k]) > 0);

export const esquemaNota = registro('nota', { t: z.string() });
export type Nota = z.infer<typeof esquemaNota>;
