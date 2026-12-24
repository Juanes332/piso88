import { createFileRoute, redirect } from '@tanstack/react-router';
import { z } from 'zod';
import { consultaPersona } from '@/acceso/consultas';
import { destinoSeguro } from '@/acceso/dominio';
import { Entrada } from '@/acceso/ui/Entrada';

export const Route = createFileRoute('/entrar')({
  validateSearch: z.object({ destino: z.string().optional().catch(undefined) }),
  beforeLoad: async ({ context: { queryClient, puertos }, search }) => {
    if (await queryClient.ensureQueryData(consultaPersona(puertos.porteria)))
      throw redirect({ href: destinoSeguro(search.destino), replace: true });
  },
  component: () => <Entrada destino={destinoSeguro(Route.useSearch().destino)} />,
});
