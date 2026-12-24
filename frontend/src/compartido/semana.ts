import { z } from 'zod';
import { type Dia, hoy, lunesDe, sumar } from '@/compartido/fechas';

/** Búsqueda de una pantalla por semanas. Cualquier día vale por su lunes, y sin `semana` es la actual. */
export const busquedaSemana = z.object({
  semana: z.iso.date().transform(lunesDe).optional().catch(undefined),
});

/** Semana a la que ir. La actual no se escribe en la dirección, así sigue siendo la actual otro día. */
export const semanaVecina = (lunes: Dia, n: 1 | -1): Dia | undefined => {
  const destino = sumar(lunes, 7 * n);
  return destino === lunesDe(hoy()) ? undefined : destino;
};
