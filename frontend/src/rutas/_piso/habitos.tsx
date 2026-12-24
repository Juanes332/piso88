import { createFileRoute } from '@tanstack/react-router';
import { PaginaHabitos } from '@/habitos/ui/PaginaHabitos';
import { busquedaSemana } from '@/compartido/semana';

export const Route = createFileRoute('/_piso/habitos')({
  validateSearch: busquedaSemana,
  component: PaginaHabitos,
});
