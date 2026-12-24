import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { usePuertos } from '@/puertos';
import type { Credenciales } from './dominio';
import type { Porteria } from './puertos';

export const consultaPersona = (porteria: Porteria) =>
  queryOptions({ queryKey: ['persona'], queryFn: () => porteria.quien(), staleTime: Infinity });

export function useEntrar() {
  const { porteria } = usePuertos();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ nueva, ...c }: Credenciales & { nueva: boolean }) =>
      nueva ? porteria.registrar(c) : porteria.entrar(c),
    onSuccess: (persona) => {
      // Nada de quien usó antes este navegador debe quedar a la vista.
      qc.clear();
      qc.setQueryData(consultaPersona(porteria).queryKey, persona);
    },
  });
}

export function useSalir() {
  const { porteria } = usePuertos();
  return useMutation({
    mutationFn: () => porteria.salir(),
    // Una carga completa suelta también el audio y todo el estado en memoria.
    onSuccess: () => window.location.assign('/entrar'),
  });
}

export function useCambiarClave() {
  const { porteria } = usePuertos();
  return useMutation({
    mutationFn: ({ actual, nueva }: { actual: string; nueva: string }) =>
      porteria.cambiarClave(actual, nueva),
  });
}
