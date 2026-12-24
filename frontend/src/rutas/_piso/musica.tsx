import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { filtrosDisco, partesMusica } from '@/musica/partes';
import { PaginaMusica } from '@/musica/ui/PaginaMusica';

/** Sin `parte` se ve el registro, y sin `estado`, toda la discoteca. */
const busqueda = z.object({
  parte: z.enum(partesMusica).optional().catch(undefined),
  estado: z.enum(filtrosDisco).optional().catch(undefined),
});

export const Route = createFileRoute('/_piso/musica')({
  validateSearch: busqueda,
  component: PaginaMusica,
});
