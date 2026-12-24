import { useCallback } from 'react';
import { avisar } from '@/compartido/avisos';
import type { Dia } from '@/compartido/fechas';
import { rafaga } from '@/compartido/ui/rafaga';
import { idJornada } from '@/diario/dominio';
import { useCambiar, usePiso } from '@/piso/consultas';
import { type Habito, versionDe, versiones } from '../dominio';
import { cumplido, totalCumplido } from '../reglas';

/** Anota cuánto se hizo de un hábito en un día y celebra si se cumple o su bot sube de versión. */
export function useMarcarHabito() {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  return useCallback(
    (habito: Habito, dia: Dia, valor: number) => {
      const { id, n, g } = habito;
      const cumple = valor >= g;
      cambiar(
        { [idJornada(dia)]: { kind: 'dia', d: dia, [`h_${id}`]: valor } },
        cumple ? `${n}: hecho` : valor ? `${n}: ${valor} de ${g}` : `${n}: a cero`,
      );
      if (!cumple || cumplido(piso, habito, dia)) return;
      rafaga();
      const antes = totalCumplido(piso, habito);
      const nueva = versionDe(antes + 1);
      if (nueva <= versionDe(antes)) return;
      rafaga('star', 40);
      avisar(`Tu bot de «${n}» subió a versión ${versiones[nueva]?.nombre.toLowerCase()}`);
    },
    [piso, cambiar],
  );
}
