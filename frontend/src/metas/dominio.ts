import { z } from 'zod';
import { numero, registro, texto } from '@/compartido/campos';

export const paisajes = ['playa', 'montaña', 'casa', 'estudio', 'viaje', 'salud'] as const;
export type Paisaje = (typeof paisajes)[number];

export const esquemaMeta = registro('meta', {
  t: z.string(),
  /** Siguiente paso. */ x: texto,
  e: z.enum(paisajes).catch('playa'),
  /** Pasos dados. */ k: numero,
  ph: texto,
});
export type Meta = z.infer<typeof esquemaMeta>;
