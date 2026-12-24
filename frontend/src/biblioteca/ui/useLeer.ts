import { useCallback } from 'react';
import { plural } from '@/compartido/fechas';
import { rafaga } from '@/compartido/ui/rafaga';
import { useCambiar, usePiso } from '@/piso/consultas';
import type { Libro } from '../dominio';
import { avanzarPaginas } from '../reglas';

/** Suma páginas a un libro y a la jornada de hoy, y lo celebra. Un número negativo corrige. */
export function useLeer() {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  return useCallback(
    (libro: Libro, paginas: number) => {
      const { cambios, leidas, terminado } = avanzarPaginas(piso, libro, paginas);
      cambiar(
        cambios,
        terminado
          ? '¡Libro terminado! Ya cayó en tu estantería'
          : `${plural(leidas, 'página', 'páginas')} en ${libro.t}`,
      );
      rafaga('page', terminado ? 40 : 12);
    },
    [piso, cambiar],
  );
}
