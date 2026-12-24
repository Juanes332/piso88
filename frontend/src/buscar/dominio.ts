import type { Dia } from '@/compartido/fechas';
import type { Piso } from '@/piso/dominio';

const nombres = {
  item: 'Agenda',
  nota: 'Nota',
  dia: 'Diario',
  gasto: 'Gasto',
  esc: 'Escucha',
  libro: 'Libro',
  meta: 'Meta',
  disco: 'Música',
  plist: 'Playlist',
  chk: 'Lista',
} as const;
type Buscable = keyof typeof nombres;
export interface Hallazgo {
  readonly tipo: Buscable;
  readonly que: string;
  readonly id: string;
  readonly dia: Dia;
  readonly texto: string;
}

/** Textos por los que se encuentra cada cosa. El primero no vacío es el que se muestra. */
function textos(piso: Piso): Record<Buscable, readonly { id: string; d?: Dia; t: readonly string[] }[]> {
  return {
    item: piso.item.map((x) => ({ ...x, t: [x.t, x.nt, x.li, ...x.tags, ...x.sub.map((s) => s.t)] })),
    nota: piso.nota.map((x) => ({ ...x, t: [x.t] })),
    dia: piso.dia.map((x) => ({ id: x.id, d: x.d, t: [x.note, x.gr, x.so?.t ?? '', x.so?.a ?? ''] })),
    gasto: piso.gasto.map((x) => ({ ...x, t: [x.s, x.c] })),
    esc: piso.esc.map((x) => ({ ...x, t: [x.t, x.a] })),
    libro: piso.libro.map((x) => ({ id: x.id, t: [x.t, x.a, x.ci] })),
    meta: piso.meta.map((x) => ({ id: x.id, t: [x.t, x.x] })),
    disco: piso.disco.map((x) => ({ id: x.id, t: [x.t, x.a, x.nt] })),
    plist: piso.plist.map((x) => ({ id: x.id, t: [x.t, x.so] })),
    chk: piso.chk.map((x) => ({ id: x.id, t: [x.t, ...x.its.map((i) => i.t)] })),
  };
}
const llano = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

export function buscarEn(piso: Piso, frase: string, tope = 30): Hallazgo[] {
  const q = llano(frase.trim());
  if (q.length < 2) return [];
  const todo = textos(piso);
  return (Object.keys(nombres) as Buscable[])
    .flatMap((tipo) =>
      todo[tipo]
        .filter((x) => llano(x.t.join(' ')).includes(q))
        .map((x) => ({
          tipo,
          que: nombres[tipo],
          id: x.id,
          dia: x.d ?? '',
          texto: (x.t.find(Boolean) ?? '').slice(0, 110),
        })),
    )
    .slice(0, tope);
}
