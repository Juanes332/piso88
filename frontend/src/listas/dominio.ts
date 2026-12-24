import { z } from 'zod';
import { registro, si } from '@/compartido/campos';
import { mayuscula } from '@/compartido/fechas';

export const esquemaLista = registro('chk', {
  t: z.string(),
  its: z.array(z.object({ t: z.string(), ok: si })).default([]),
});
export type Lista = z.infer<typeof esquemaLista>;
export type Elemento = Lista['its'][number];

const partir = (texto: string, separador: string) =>
  texto
    .split(separador)
    .map((s) => s.trim())
    .filter(Boolean);

export const alternar = (its: readonly Elemento[], n: number): Elemento[] =>
  its.map((x, i) => (i === n ? { ...x, ok: !x.ok } : x));
/** Añade lo escrito, separado por comas. */
export const anadir = (its: readonly Elemento[], texto: string): Elemento[] => [
  ...its,
  ...partir(texto, ',').map((t) => ({ t: mayuscula(t), ok: false })),
];
export const pendientes = (its: readonly Elemento[]): Elemento[] => its.filter((x) => !x.ok);
/** Rehace los elementos, uno por línea. Lo que ya estaba conserva su marca. */
export const desdeLineas = (its: readonly Elemento[], texto: string): Elemento[] =>
  partir(texto, '\n').map((t) => ({ t, ok: its.find((x) => x.t === t)?.ok ?? false }));
/** La lista que se ve en Comidas. */
export const listaDeCompra = (listas: readonly Lista[]) => listas.find((l) => /^compra/i.test(l.t));
