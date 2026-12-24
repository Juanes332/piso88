import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { PaginaEnfoque } from '@/enfoque/ui/PaginaEnfoque';

/** `tarea` es el id de la tarea en la que concentrarse. */
const busqueda = z.object({ tarea: z.string().optional().catch(undefined) });

export const Route = createFileRoute('/_piso/enfoque')({
  validateSearch: busqueda,
  component: PaginaEnfoque,
});
