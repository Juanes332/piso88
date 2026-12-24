import { type Dia, ultimos } from '@/compartido/fechas';
import type { Escucha, Practica } from './dominio';

const contar = (pares: Iterable<readonly [string, number]>) => {
  const suma = new Map<string, number>();
  for (const [clave, n] of pares) suma.set(clave, (suma.get(clave) ?? 0) + n);
  return suma;
};
/** Los artistas con más escuchas, de más a menos. */
export const artistasFavoritos = (escuchas: readonly Escucha[], n = 5) =>
  [...contar(escuchas.filter((e) => e.a).map((e) => [e.a, 1]))].sort((a, b) => b[1] - a[1]).slice(0, n);

export const escuchasDe = (escuchas: readonly Escucha[], dia: Dia) =>
  escuchas.filter((e) => e.d === dia).length;
export const minutosDe = (practicas: readonly Practica[], dia: Dia) =>
  practicas.filter((p) => p.d === dia).reduce((n, p) => n + p.min, 0);
export const minutosPorInstrumento = (practicas: readonly Practica[]) => [
  ...contar(practicas.map((p) => [p.ins, p.min])),
];

export interface GrupoDeEscuchas {
  readonly dia: Dia;
  readonly escuchas: readonly Escucha[];
}
/** Las últimas `n` escuchas, de la más reciente a la más antigua y juntas por día. */
export function registroPorDia(escuchas: readonly Escucha[], n = 40): GrupoDeEscuchas[] {
  const recientes = escuchas.toSorted((a, b) => b.ts - a.ts).slice(0, n);
  return [...Map.groupBy(recientes, (e) => e.d)].map(([dia, suyas]) => ({ dia, escuchas: suyas }));
}
export const nombreDelDia = (dia: Dia, formato: (dia: Dia) => string) => {
  const [ayer, hoy] = ultimos(2);
  return dia === hoy ? 'Hoy' : dia === ayer ? 'Ayer' : formato(dia);
};
