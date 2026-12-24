import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { PaginaDiario } from '@/diario/ui/PaginaDiario';

export const Route = createFileRoute('/_piso/diario')({
  validateSearch: z.object({
    dia: z.iso.date().optional().catch(undefined),
    mes: z
      .string()
      .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
      .optional()
      .catch(undefined),
  }),
  component: PaginaDiario,
});
