import { useCallback } from 'react';
import { type Dia, hoy } from '@/compartido/fechas';
import { rafaga } from '@/compartido/ui/rafaga';
import { useCambiar } from '@/piso/consultas';
import { nuevoId } from '@/registros/dominio';
import { type Entrada, esTarea, hechaEn, marcar } from '../dominio';

/** Marca como hecha una entrada en un día, o la deja pendiente si ya lo estaba. */
export function useMarcarEntrada() {
  const cambiar = useCambiar();
  return useCallback(
    (entrada: Entrada, dia: Dia) => {
      const hecha = !hechaEn(entrada, dia);
      if (hecha) rafaga();
      cambiar(
        marcar(entrada, hecha, dia, hoy(), nuevoId()),
        !hecha
          ? 'Pendiente otra vez'
          : entrada.rep && esTarea(entrada)
            ? 'Hecho. La próxima ya está en tu lista'
            : 'Hecho',
      );
    },
    [cambiar],
  );
}
