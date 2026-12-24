import { createFileRoute } from '@tanstack/react-router';
import { PaginaComidas } from '@/comidas/ui/PaginaComidas';
import { busquedaSemana } from '@/compartido/semana';

export const Route = createFileRoute('/_piso/comidas')({
  validateSearch: busquedaSemana,
  component: PaginaComidas,
});
