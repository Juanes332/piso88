import { createFileRoute, redirect } from '@tanstack/react-router';
import { consultaPersona } from '@/acceso/consultas';
import { abrirEnfoque } from '@/enfoque/temporizador';
import { usarPistas } from '@/musica/reproductor';
import { Marco } from '@/marco/Marco';
import { consultaRegistros } from '@/piso/consultas';

export const Route = createFileRoute('/_piso')({
  beforeLoad: async ({ context: { queryClient, puertos }, location }) => {
    const persona = await queryClient.ensureQueryData(consultaPersona(puertos.porteria));
    if (!persona)
      throw redirect({ to: '/entrar', search: location.href === '/' ? {} : { destino: location.href } });
    puertos.cola.abrir(persona.id);
    abrirEnfoque(persona.id);
    usarPistas(persona.id, puertos.pistas);
    return { persona };
  },
  loader: ({ context: { queryClient, puertos } }) => queryClient.ensureQueryData(consultaRegistros(puertos)),
  component: Marco,
});
