import type { Dia } from '@/compartido/fechas';
import { idJornada } from '@/diario/dominio';
import type { Piso } from '@/piso/dominio';
import type { Cambios } from '@/registros/dominio';

const MINUTOS_DEL_DIA = 1440;
/** Suma los minutos al día y, si sigue existiendo, a la tarea. */
export function anotarMinutos(piso: Piso, minutos: number, dia: Dia, tarea: string): Cambios {
  const foc = Math.min(MINUTOS_DEL_DIA, piso.jornada(dia).foc + minutos);
  const suya = tarea ? piso.buscar('item', tarea) : undefined;
  return {
    [idJornada(dia)]: { kind: 'dia', d: dia, foc },
    ...(suya && { [suya.id]: { fm: suya.fm + minutos } }),
  };
}
