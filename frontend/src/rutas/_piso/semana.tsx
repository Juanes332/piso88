import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { PaginaSemana } from '@/agenda/ui/PaginaSemana';
import { lunesDe } from '@/compartido/fechas';

const busqueda = z.object({
  vista: z.enum(['mes']).optional().catch(undefined),
  /** Lunes de la semana visible. Vale cualquiera de sus días. */
  semana: z.iso.date().transform(lunesDe).optional().catch(undefined),
  /** Mes visible, AAAA-MM. */
  mes: z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
    .optional()
    .catch(undefined),
});

export const Route = createFileRoute('/_piso/semana')({
  validateSearch: busqueda,
  component: PaginaSemana,
});
