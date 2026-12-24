import { useCallback } from 'react';
import type { Dia } from '@/compartido/fechas';
import { useCambiar } from '@/piso/consultas';
import { idJornada, type Jornada } from '../dominio';

type Anotable = Pick<Jornada, 'water' | 'mood' | 'sleep' | 'note' | 'gr' | 'mz'>;
/** Anota campos de un día. Con null, el campo queda sin responder. */
export function useAnotarDia() {
  const cambiar = useCambiar();
  return useCallback(
    (d: Dia, campos: { [K in keyof Anotable]?: Anotable[K] | null }, mensaje?: string) =>
      cambiar({ [idJornada(d)]: { kind: 'dia', d, ...campos } }, mensaje),
    [cambiar],
  );
}
