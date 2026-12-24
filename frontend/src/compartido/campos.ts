import { z } from 'zod';

/** Piezas con las que cada módulo describe sus registros. El servidor nunca envía null. */
export const texto = z.string().default('');
export const numero = z.number().default(0);
export const si = z.boolean().default(false);
export const registro = <K extends string, F extends z.ZodRawShape>(kind: K, campos: F) =>
  z.object({ id: z.string(), kind: z.literal(kind), ...campos });
