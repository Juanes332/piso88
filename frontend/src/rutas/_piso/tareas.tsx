import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { PaginaTareas } from '@/agenda/ui/PaginaTareas';

const busqueda = z.object({
  vista: z.enum(['tablero', 'matriz']).optional().catch(undefined),
  /** Nombre de una lista, o «#etiqueta». */
  filtro: z.string().optional().catch(undefined),
});

export const Route = createFileRoute('/_piso/tareas')({
  validateSearch: busqueda,
  component: PaginaTareas,
});
