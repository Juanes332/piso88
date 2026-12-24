import { aFecha, type Dia, hoy, lunesDe, semanaDe, sumar } from '@/compartido/fechas';
import { avance, tieneVida } from '@/diario/dominio';
import { cumplido, habitosDe } from '@/habitos/reglas';
import { tocaEl } from '@/habitos/dominio';
import { leyendoAhora } from '@/biblioteca/reglas';
import type { Piso } from '@/piso/dominio';
import { articulos, atributos, guardianes, rangos } from './dominio';

const sumarTodo = <T>(xs: readonly T[], f: (x: T) => number) => xs.reduce((a, x) => a + f(x), 0);
const tareasDe = (piso: Piso) => piso.item.filter((i) => i.type === 'tarea');

/** La experiencia sale siempre de los registros: no se guarda, así que no puede desajustarse. */
export function experiencia(piso: Piso): number {
  return (
    sumarTodo(
      piso.dia,
      (j) =>
        10 * piso.hab.filter((h) => avance(j, h.id) >= h.g).length +
        (j.water >= 8 ? 5 : 0) +
        (j.note ? 5 : 0) +
        Math.floor(j.foc / 5) +
        (j.mz ? 30 : 0),
    ) +
    5 * piso.item.filter((i) => i.ok).length +
    sumarTodo(piso.libro, (l) => Math.floor(l.r / 10)) +
    80 * piso.brecha.length +
    sumarTodo(piso.prac, (p) => Math.floor(p.min / 5))
  );
}
export const nivelDe = (xp: number) => Math.floor(Math.sqrt(xp / 60)) + 1;
export const xpParaNivel = (nivel: number) => (nivel - 1) ** 2 * 60;
export const rangoDe = (nivel: number) => rangos.findLastIndex((r) => nivel >= r.desde);

/** Mezcla estable: el mismo día da siempre la misma misión. */
const semilla = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

export interface Objetivo {
  readonly id: string;
  readonly texto: string;
  readonly meta: number;
  readonly lleva: number;
}
export function misionDe(piso: Piso, dia: Dia = hoy()) {
  const j = piso.jornada(dia);
  const tareas = tareasDe(piso);
  const o = (id: string, texto: string, meta: number, lleva: number): Objetivo => ({
    id,
    texto,
    meta,
    lleva,
  });
  const posibles = [
    o('w', 'Bebe 8 vasos de agua', 8, j.water),
    o('t', 'Cierra 2 tareas', 2, tareas.filter((i) => i.ok && i.od === dia).length),
    o('s', 'Registra una canción', 1, piso.esc.filter((e) => e.d === dia).length),
    o('f', 'Enfócate 25 minutos', 25, j.foc),
    o('n', 'Anota cómo te sientes', 1, j.mood !== undefined || j.note ? 1 : 0),
    ...(leyendoAhora(piso).length ? [o('p', 'Lee 10 páginas', 10, j.pg)] : []),
    ...(piso.prac.length
      ? [
          o(
            'e',
            'Practica 10 minutos',
            10,
            sumarTodo(
              piso.prac.filter((p) => p.d === dia),
              (p) => p.min,
            ),
          ),
        ]
      : []),
  ];
  const s = semilla(dia);
  posibles.sort((a, b) => semilla(a.id + s) - semilla(b.id + s));
  const ayer = piso.jornada(sumar(dia, -1));
  /** Tras un día en blanco, la misión es más corta. */
  const suave = !(tieneVida(ayer) || ayer.pg || ayer.foc || tareas.some((i) => i.od === ayer.d));
  const objetivos = posibles.slice(0, suave ? 2 : 4);
  const habitos = habitosDe(piso).filter((h) => tocaEl(h, dia));
  if (habitos.length) {
    const meta = Math.min(3, habitos.length);
    objetivos.unshift(
      o(
        'h',
        `Cumple ${meta} ${meta === 1 ? 'hábito' : 'hábitos'}`,
        meta,
        habitos.filter((h) => cumplido(piso, h, dia)).length,
      ),
    );
  }
  return { objetivos, suave, completa: objetivos.every((x) => x.lleva >= x.meta), cobrada: j.mz };
}

export function atributosDe(piso: Piso) {
  const base: Record<(typeof atributos)[number]['id'], number> = {
    fu: sumarTodo(piso.dia, (j) => piso.hab.filter((h) => avance(j, h.id) >= h.g).length) / 3,
    ag: tareasDe(piso).filter((i) => i.ok).length,
    vi: sumarTodo(piso.dia, (j) => (j.water >= 6 ? 1 : 0) + (j.sleep >= 7 ? 1 : 0)),
    in: sumarTodo(piso.dia, (j) => (j.pg + j.foc) / 25),
    pe: piso.esc.length / 2 + piso.dia.filter((j) => j.note).length + sumarTodo(piso.prac, (p) => p.min) / 20,
  };
  return atributos.map((a) => ({
    ...a,
    valor: 10 + Math.floor(Math.sqrt(base[a.id]) * 3) + (piso.ajustes.pt[a.id] ?? 0),
  }));
}
export const puntosLibres = (piso: Piso) =>
  3 * (nivelDe(experiencia(piso)) - 1) - sumarTodo(Object.values(piso.ajustes.pt), (n) => n);

export const guardianDe = (lunes: Dia) => Math.round(aFecha(lunes).getTime() / 6048e5) % guardianes.length;
export function brechaDe(piso: Piso, lunes: Dia = lunesDe(hoy())) {
  const tareas = tareasDe(piso);
  const daño = Math.round(
    sumarTodo(semanaDe(lunes), (d) => {
      const j = piso.jornada(d);
      return (
        3 * piso.hab.filter((h) => cumplido(piso, h, d)).length +
        6 * tareas.filter((t) => t.ok && t.od === d).length +
        j.foc / 5 +
        j.pg / 5 +
        (j.mz ? 15 : 0) +
        (j.water >= 8 ? 4 : 0)
      );
    }),
  );
  const energia = 200 + Math.min(30, piso.hab.length * 5) * 4;
  const cerrada = piso.brecha.some((b) => b.d === lunes);
  return { lunes, guardian: guardianDe(lunes), daño, energia, cerrada, debilitado: daño >= energia };
}

export const creditosDe = (piso: Piso) =>
  50 * piso.dia.filter((j) => j.mz).length +
  120 * piso.brecha.length +
  40 * (nivelDe(experiencia(piso)) - 1) -
  sumarTodo(
    articulos.filter((a) => piso.ajustes.inv.includes(a.id)),
    (a) => a.precio,
  );
