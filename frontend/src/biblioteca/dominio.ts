import { z } from 'zod';
import { numero, registro, texto } from '@/compartido/campos';

export const estadosLibro = {
  quiero: 'Quiero leer',
  leyendo: 'Leyendo',
  fin: 'Terminado',
  pausa: 'En pausa',
} as const;
export type EstadoLibro = keyof typeof estadosLibro;

export const esquemaLibro = registro('libro', {
  t: z.string(),
  a: texto,
  /** Páginas. */ p: z.number().default(1),
  /** Leídas. */ r: numero,
  st: z.enum(['quiero', 'leyendo', 'fin', 'pausa']).catch('leyendo'),
  /** Nota de 0 a 5. */ ra: numero,
  /** Género. */ g: texto,
  /** Color, índice de la paleta. */ c: numero,
  /** Foto de portada. */ ph: texto,
  /** Citas, una por línea. */ ci: texto,
  nt: texto,
  /** Día en que se terminó. */ end: texto,
  /** Último avance, en milisegundos. */ u: numero,
});
export type Libro = z.infer<typeof esquemaLibro>;
