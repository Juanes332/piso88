import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { racha, rachaGeneral } from '@/habitos/reglas';
import { abrirPiso } from '@/piso/dominio';
import { brechaDe, creditosDe, experiencia, misionDe, nivelDe, rangoDe } from './reglas';

beforeEach(() => void vi.useFakeTimers({ now: new Date(2026, 0, 9, 10) })); // viernes
afterEach(() => void vi.useRealTimers());

const piso = (...xs: { id: string; [k: string]: unknown }[]) =>
  abrirPiso(Object.fromEntries(xs.map((x) => [x.id, x])));
const dia = (d: string, x: object = {}) => ({ id: `d${d}`, kind: 'dia', d, ...x });
const habito = { id: 'h', kind: 'hab', n: 'Leer', c: 'pulpo', g: 15, dy: [1, 3, 5] };

test('la experiencia suma cada cosa que se hace', () => {
  const p = piso(
    habito,
    dia('2026-01-09', { h_h: 15, water: 8, note: 'x', foc: 25, mz: true }),
    { id: 't', kind: 'item', type: 'tarea', t: 'x', ok: true },
    { id: 'l', kind: 'libro', t: 'x', p: 100, r: 55 },
    { id: 'b', kind: 'brecha', d: '2025-12-29', b: 1 },
    { id: 'p', kind: 'prac', d: '2026-01-09', ins: 'x', min: 20 },
  );
  expect(experiencia(p)).toBe(10 + 5 + 5 + 5 + 30 + 5 + 5 + 80 + 4);
});
test('niveles y rangos', () => {
  expect([0, 59, 60, 240].map(nivelDe)).toEqual([1, 1, 2, 3]);
  expect([1, 4, 23].map(rangoDe)).toEqual([0, 1, 5]);
});
test('la racha salta los días en que no toca y hoy sigue a tiempo', () => {
  const p = piso(
    habito,
    dia('2026-01-05', { h_h: 15 }),
    dia('2026-01-07', { h_h: 20 }),
    dia('2026-01-02', { h_h: 3 }),
  );
  expect(racha(p, p.hab[0]!)).toBe(2);
});
test('siete días seguidos regalan uno libre que cubre una ausencia', () => {
  const dias = [
    '2025-12-31',
    '2026-01-01',
    '2026-01-02',
    '2026-01-03',
    '2026-01-04',
    '2026-01-05',
    '2026-01-06',
    '2026-01-08',
  ];
  expect(rachaGeneral(piso(...dias.map((d) => dia(d, { water: 1 }))))).toEqual({ dias: 8, libres: 0 });
});
test('la misión es estable durante el día y suave tras un día en blanco', () => {
  const p = piso(habito);
  expect(misionDe(p)).toEqual(misionDe(p));
  expect(misionDe(p).objetivos).toHaveLength(3);
  expect(misionDe(piso(habito, dia('2026-01-08', { water: 1 }))).objetivos).toHaveLength(5);
});
test('la brecha cuenta solo la semana y los créditos descuentan compras', () => {
  const p = piso(dia('2026-01-04', { foc: 500 }), dia('2026-01-05', { foc: 1000, mz: true }), {
    id: 'cfg',
    kind: 'cfg',
    inv: ['rug'],
  });
  expect(brechaDe(p)).toMatchObject({
    lunes: '2026-01-05',
    daño: 215,
    energia: 200,
    debilitado: true,
    cerrada: false,
  });
  expect(creditosDe(p)).toBe(50 + 40 * (nivelDe(330) - 1) - 60);
});
test('un registro ilegible no impide ver los demás', () => {
  const aviso = vi.spyOn(console, 'warn').mockImplementation(() => {});
  expect(piso(habito, { id: 'x', kind: 'hab', n: 5 }).hab).toHaveLength(1);
  expect(aviso).toHaveBeenCalledOnce();
});
