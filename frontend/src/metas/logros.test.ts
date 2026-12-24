import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { sumar } from '@/compartido/fechas';
import { abrirPiso } from '@/piso/dominio';
import { logros } from './logros';

beforeEach(() => void vi.useFakeTimers({ now: new Date(2026, 0, 9, 10) }));
afterEach(() => void vi.useRealTimers());

type Crudo = { kind: string; [k: string]: unknown };
const conseguidos = (...xs: Crudo[]) => {
  const piso = abrirPiso(Object.fromEntries(xs.map((x, i) => [`x${i}`, { ...x, id: `x${i}` }])));
  return logros.filter((l) => l.cumple(piso)).map((l) => l.nombre);
};
const conDias = (dias: { d: string; [k: string]: unknown }[], ...otros: { id: string; kind: string }[]) => {
  const xs = [...dias.map((x) => ({ id: `d${x.d}`, kind: 'dia', ...x })), ...otros];
  const piso = abrirPiso(Object.fromEntries(xs.map((x) => [x.id, x])));
  return logros.filter((l) => l.cumple(piso)).map((l) => l.nombre);
};
const dias = (n: number, campos: object) =>
  Array.from({ length: n }, (_, i) => ({ d: sumar('2026-01-09', -i), ...campos }));
const veces = (n: number, x: Crudo) => Array.from({ length: n }, () => x);

test('un piso vacío no tiene logros', () => {
  expect(conseguidos()).toEqual([]);
});
test.each<[string, Crudo, number]>([
  ['Primer libro terminado', { kind: 'libro', t: 'x', p: 10, r: 10 }, 1],
  ['Semana cerrada', { kind: 'cierre', d: '2026-01-05' }, 1],
  ['Diez tareas hechas', { kind: 'item', type: 'tarea', t: 'x', ok: true }, 10],
  ['Cien tareas hechas', { kind: 'item', type: 'tarea', t: 'x', ok: true }, 100],
  ['Diez horas de práctica', { kind: 'prac', d: '2026-01-05', ins: 'x', min: 60 }, 10],
  ['Diez discos escuchados', { kind: 'disco', t: 'x', st: 2 }, 10],
  ['Primera brecha cerrada', { kind: 'brecha', d: '2026-01-05', b: 1 }, 1],
  ['Semana cocinada', { kind: 'comida', d: '2026-01-05', cen: 'Arroz' }, 7],
  ['Meta de ahorro cumplida', { kind: 'ahorro', t: 'x', n: 100, k: 100 }, 1],
])('%s llega justo a tiempo', (nombre, crudo, hacen) => {
  expect(conseguidos(...veces(hacen, crudo))).toContain(nombre);
  expect(conseguidos(...veces(hacen - 1, crudo))).not.toContain(nombre);
});
test.each<[string, object, number]>([
  ['Primer arranque', { mood: 0 }, 1],
  ['Siete días seguidos', { water: 1 }, 7],
  ['Un mes seguido', { water: 1 }, 30],
  ['Diez días con agua completa', { water: 8 }, 10],
  ['Cinco páginas de diario', { note: 'x' }, 5],
  ['Cinco horas de enfoque', { foc: 60 }, 5],
  ['Siete canciones del día', { so: { t: 'x' } }, 7],
  ['Siete misiones diarias', { mz: true }, 7],
])('%s cuenta días', (nombre, campos, hacen) => {
  expect(conDias(dias(hacen, campos))).toContain(nombre);
  expect(conDias(dias(hacen - 1, campos))).not.toContain(nombre);
});
test('todo encendido pide cumplir todos los hábitos el mismo día', () => {
  const a = { id: 'a', kind: 'hab', n: 'Leer', c: 'pez', g: 10 };
  const b = { id: 'b', kind: 'hab', n: 'Nadar', c: 'pez' };
  const nombre = 'Todo encendido en un día';
  expect(conDias([{ d: '2026-01-08', h_a: 10, h_b: 1 }], a, b)).toContain(nombre);
  expect(
    conDias(
      [
        { d: '2026-01-08', h_a: 10 },
        { d: '2026-01-07', h_a: 9, h_b: 1 },
      ],
      a,
      b,
    ),
  ).not.toContain(nombre);
});
test('los rangos salen de la experiencia', () => {
  // El nivel 8 empieza en 2940 puntos y el 23 en 29040. Cada diez páginas dan uno.
  const leidas = (r: number) => conseguidos({ kind: 'libro', t: 'x', p: 1e6, r });
  expect(leidas(29_390)).toEqual([]);
  expect(leidas(29_400)).toEqual(['Rango C']);
  expect(leidas(290_400)).toEqual(['Rango C', 'Rango S']);
});
