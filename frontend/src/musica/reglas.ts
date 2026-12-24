import { hoy } from '@/compartido/fechas';
import type { Piso } from '@/piso/dominio';
import { type Cambios, nuevoId } from '@/registros/dominio';

const igual = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
/** Registra una escucha y, si es nueva, guarda la canción en la discoteca. */
export function escuchar(piso: Piso, titulo: string, artista: string, animo = 3): Cambios {
  const conocida = piso.disco.some((x) => igual(x.t, titulo) && igual(x.a, artista));
  return {
    [nuevoId('e')]: { kind: 'esc', d: hoy(), ts: Date.now(), t: titulo, a: artista, m: animo },
    ...(conocida ? {} : { [nuevoId()]: { kind: 'disco', t: titulo, a: artista, ty: 'Canción', st: 2 } }),
  };
}
