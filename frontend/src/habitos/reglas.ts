import { type Dia, hoy, sumar } from '@/compartido/fechas';
import { avance, tieneVida } from '@/diario/dominio';
import type { Piso } from '@/piso/dominio';
import { type Habito, tocaEl } from './dominio';

export const habitosDe = (piso: Piso) => piso.hab.toSorted((a, b) => a.o - b.o);
export const avanceDe = (piso: Piso, h: Habito, dia: Dia) => avance(piso.jornada(dia), h.id);
export const cumplido = (piso: Piso, h: Habito, dia: Dia) => avanceDe(piso, h, dia) >= h.g;
/** Los que tocan ese día y cuántos van. */
export function resumenDelDia(piso: Piso, dia: Dia) {
  const tocan = habitosDe(piso).filter((h) => tocaEl(h, dia));
  return { tocan, hechos: tocan.filter((h) => cumplido(piso, h, dia)).length };
}
const diasCumplidos = (piso: Piso, h: Habito) =>
  piso.dia
    .filter((j) => avance(j, h.id) >= h.g)
    .map((j) => j.d)
    .sort();
export const totalCumplido = (piso: Piso, h: Habito) => diasCumplidos(piso, h).length;

/** Días seguidos. Los días en que no toca no la rompen, y hoy todavía está a tiempo. */
export function racha(piso: Piso, h: Habito): number {
  const primero = diasCumplidos(piso, h)[0];
  if (!primero) return 0;
  let n = 0;
  for (let d = cumplido(piso, h, hoy()) ? hoy() : sumar(hoy(), -1); d >= primero; d = sumar(d, -1)) {
    if (cumplido(piso, h, d)) n++;
    else if (tocaEl(h, d)) break;
  }
  return n;
}
export function mejorRacha(piso: Piso, h: Habito): number {
  const primero = diasCumplidos(piso, h)[0];
  if (!primero) return 0;
  let mejor = 0;
  let n = 0;
  for (let d = primero; d <= hoy(); d = sumar(d, 1)) {
    if (cumplido(piso, h, d)) mejor = Math.max(mejor, ++n);
    else if (tocaEl(h, d) && d < hoy()) n = 0;
  }
  return mejor;
}
/** Racha de días con algo anotado. Cada siete días regala uno libre, que cubre una ausencia. */
export function rachaGeneral(piso: Piso): { dias: number; libres: number } {
  const activos = new Set(piso.dia.filter(tieneVida).map((j) => j.d));
  let dias = 0;
  let libres = 0;
  const primero = [...activos].sort()[0];
  if (!primero) return { dias, libres };
  for (let d = primero; d <= hoy(); d = sumar(d, 1)) {
    if (activos.has(d)) {
      if (++dias % 7 === 0) libres++;
    } else if (d !== hoy()) {
      if (libres) libres--;
      else dias = 0;
    }
  }
  return { dias, libres };
}
/** Cuánto lleva tras un toque: suma un poco, y si ya estaba cumplido vuelve a cero. */
export function siguienteAvance(piso: Piso, h: Habito, dia: Dia): number {
  const v = avanceDe(piso, h, dia);
  if (v >= h.g) return 0;
  return Math.min(h.g, v + (h.g <= 5 ? 1 : Math.ceil(h.g / 15) * 5));
}
