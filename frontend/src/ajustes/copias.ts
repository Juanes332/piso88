import { z } from 'zod';
import { type Entrada, prioridades } from '@/agenda/dominio';
import type { Cambios, Crudos } from '@/registros/dominio';

// La marca y la forma son las del planner original: sus copias se pueden traer aquí.
const copia = z.object({
  marea: z.literal(1),
  docs: z.record(z.string().regex(/^[\w-]{1,80}$/), z.looseObject({ kind: z.string() })),
});

export const hacerCopia = (crudos: Crudos) => JSON.stringify({ marea: 1, docs: crudos });

/** Lo que una copia cambia respecto a lo que hay. Lanza un error si el archivo no es una copia. */
export function leerCopia(texto: string, actuales: Crudos): Cambios {
  const { docs } = copia.parse(JSON.parse(texto));
  const cambios: Record<string, Record<string, unknown>> = {};
  for (const [id, doc] of Object.entries(docs)) {
    const { id: _, ...campos } = doc;
    // Las fotos del planner original no viajan en la copia.
    if ('ph' in campos && !z.uuid().safeParse(campos.ph).success) delete campos.ph;
    const antes = actuales[id];
    if (
      !antes ||
      Object.entries(campos).some(([k, v]) => JSON.stringify(antes[k] ?? null) !== JSON.stringify(v))
    )
      cambios[id] = campos;
  }
  return cambios;
}

const celda = (v: string) => `"${v.replace(/"/g, '""').replace(/^([=+@-])/, "'$1")}"`;
/** Agenda en CSV. La marca inicial hace que Excel lea bien las tildes. */
export const agendaEnCsv = (entradas: readonly Entrada[]) =>
  '\ufeff' +
  [
    ['Tarea', 'Tipo', 'Día', 'Hora', 'Prioridad', 'Lista', 'Etiquetas', 'Hecha'],
    ...entradas.map((i) => [
      i.t,
      i.type,
      i.d,
      i.h,
      prioridades[i.pr] ?? '',
      i.li,
      i.tags.join(' '),
      i.ok ? 'Sí' : 'No',
    ]),
  ]
    .map((fila) => fila.map(celda).join(','))
    .join('\r\n');
