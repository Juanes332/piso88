import { queryOptions, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { avisar } from '@/compartido/avisos';
import { type Puertos, usePuertos } from '@/puertos';
import { type Cambios, type Crudos, fundir, inverso } from '@/registros/dominio';
import { abrirPiso, estaEstrenado } from './dominio';
import { pisoDeEjemplo } from './ejemplo';

/** El piso propio, tal como se ve: con lo que aún no llegó al servidor. */
export const PROPIO = ['registros'] as const;
const EJEMPLO = ['ejemplo'] as const;

export const consultaRegistros = ({ almacen, cola }: Pick<Puertos, 'almacen' | 'cola'>) =>
  queryOptions({
    queryKey: PROPIO,
    // Lo que aún va de camino se ve encima de lo que dice el servidor.
    queryFn: async ({ signal }) => cola.pendientes().reduce(fundir, await almacen.listar(signal)),
    // Así llegan los cambios hechos en otro dispositivo.
    refetchInterval: 20_000,
    refetchOnWindowFocus: 'always',
    refetchOnReconnect: 'always',
  });
const consultaEjemplo = queryOptions({
  queryKey: EJEMPLO,
  queryFn: pisoDeEjemplo,
  initialData: pisoDeEjemplo,
  staleTime: Infinity,
});

/** El piso completo. `esEjemplo` indica que todavía son datos de muestra y no se guardan. */
export function usePiso() {
  const { data: propios } = useSuspenseQuery(consultaRegistros(usePuertos()));
  const { data: ejemplo } = useSuspenseQuery(consultaEjemplo);
  const esEjemplo = !estaEstrenado(propios);
  const crudos = esEjemplo ? ejemplo : propios;
  const piso = useMemo(() => abrirPiso(crudos), [crudos]);
  return { piso, esEjemplo, crudos };
}

export type Cambiar = (cambios: Cambios, mensaje?: string) => void;

/** Cambia el piso propio al instante y lo guarda detrás. */
function useGuardar() {
  const { cola } = usePuertos();
  const qc = useQueryClient();
  return useCallback(
    (cambios: Cambios) => {
      // Una lectura en curso traería datos anteriores a este cambio.
      void qc.cancelQueries({ queryKey: PROPIO });
      qc.setQueryData<Crudos>(PROPIO, (antes = {}) => fundir(antes, cambios));
      cola.meter(cambios);
    },
    [qc, cola],
  );
}

/** Cambia registros. Con mensaje, avisa y ofrece deshacer. En el ejemplo no se guarda nada. */
export function useCambiar(): Cambiar {
  const qc = useQueryClient();
  const guardar = useGuardar();
  return useCallback(
    (cambios, mensaje) => {
      const propios = qc.getQueryData<Crudos>(PROPIO) ?? {};
      const esPropio = estaEstrenado(propios);
      const antes = esPropio ? propios : (qc.getQueryData<Crudos>(EJEMPLO) ?? {});
      const aplicar = (c: Cambios) =>
        esPropio ? guardar(c) : qc.setQueryData<Crudos>(EJEMPLO, (a = {}) => fundir(a, c));
      aplicar(cambios);
      if (mensaje) avisar(mensaje, () => aplicar(inverso(antes, cambios)));
    },
    [qc, guardar],
  );
}

/** Deja el ejemplo y empieza el piso propio. Los cambios deben incluir los ajustes. */
export const useEstrenar = useGuardar;
