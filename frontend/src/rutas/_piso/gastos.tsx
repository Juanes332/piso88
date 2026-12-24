import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { PaginaGastos } from '@/finanzas/ui/PaginaGastos';

const mes = z.string().regex(/^(19|20)\d\d-(0[1-9]|1[0-2])$/);

export const Route = createFileRoute('/_piso/gastos')({
  // Sin mes, o con uno que no existe, se ve el actual.
  validateSearch: z.object({ mes: mes.optional().catch(undefined) }),
  component: PaginaGastos,
});
