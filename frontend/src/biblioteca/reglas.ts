import { hoy } from '@/compartido/fechas';
import { idJornada } from '@/diario/dominio';
import type { Piso } from '@/piso/dominio';
import type { Cambios } from '@/registros/dominio';
import type { EstadoLibro, Libro } from './dominio';

export const estadoDe = (l: Libro): EstadoLibro => (l.r >= l.p ? 'fin' : l.st);
/** Los abiertos, con el último tocado primero. */
export const leyendoAhora = (piso: Piso) =>
  piso.libro.filter((l) => estadoDe(l) === 'leyendo').sort((a, b) => b.u - a.u);

export function avanzarPaginas(
  piso: Piso,
  l: Libro,
  paginas: number,
): { cambios: Cambios; leidas: number; terminado: boolean } {
  const r = Math.max(0, Math.min(l.p, l.r + paginas));
  const terminado = r >= l.p;
  const leidas = r - l.r;
  const d = hoy();
  return {
    leidas,
    terminado,
    cambios: {
      [l.id]: { r, u: Date.now(), st: terminado ? 'fin' : 'leyendo', end: terminado ? d : null },
      [idJornada(d)]: { kind: 'dia', d, pg: Math.max(0, piso.jornada(d).pg + leidas) },
    },
  };
}
