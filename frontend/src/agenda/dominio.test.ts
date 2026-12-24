import { expect, test } from 'vitest';
import {
  cuadranteDe,
  entradasDe,
  esquemaEntrada,
  horasLibres,
  llevarACuadrante,
  marcar,
  siguiente,
  toca,
} from './dominio';

const nueva = (x: object) => esquemaEntrada.parse({ id: 'a', kind: 'item', type: 'tarea', t: 'x', ...x });

test('un día 31 mensual cae el último día de los meses cortos', () => {
  expect(toca('mes', '2026-01-31', '2026-02-28')).toBe(true);
  expect(toca('mes', '2026-01-31', '2026-03-30')).toBe(false);
  expect(siguiente('lab', '2026-01-02', '2026-01-09')).toBe('2026-01-12');
});
test('una serie aparece en sus días y se marca día a día', () => {
  const e = nueva({ type: 'evento', d: '2026-01-05', rep: 'sem' });
  expect(entradasDe([e], '2026-01-12')).toEqual([e]);
  expect(entradasDe([e], '2026-01-13')).toEqual([]);
  expect(marcar(e, true, '2026-01-12', '2026-01-12', 'n')).toEqual({ a: { dn: ['2026-01-12'] } });
});
test('cerrar una tarea que se repite deja lista la próxima, limpia', () => {
  const e = nueva({ d: '2026-01-05', rep: 'sem', st: 'curso', fm: 25, sub: [{ t: 's', ok: true }] });
  const c = marcar(e, true, '2026-01-07', '2026-01-07', 'n');
  expect(c.a).toEqual({ ok: true, od: '2026-01-07', st: null, rep: '' });
  expect(c.n).toMatchObject({
    d: '2026-01-12',
    rep: 'sem',
    ok: false,
    st: '',
    fm: 0,
    sub: [{ t: 's', ok: false }],
  });
});
test('el tiempo propio no resta horas libres', () => {
  const evento = { type: 'evento', d: '2026-01-05', h: '09:00' };
  expect(
    horasLibres([nueva({ ...evento, min: 90 }), nueva({ ...evento, min: 60, mio: true })], '2026-01-05'),
  ).toBe(13.5);
});
test('llevar una tarea a un cuadrante la deja en ese cuadrante', () => {
  for (const x of [{}, { pr: 3 }, { d: '2026-01-05' }, { d: '2026-03-01', pr: 1 }])
    for (const q of [0, 1, 2, 3]) {
      const e = nueva(x);
      expect(cuadranteDe({ ...e, ...llevarACuadrante(e, q, '2026-01-07') }, '2026-01-07')).toBe(q);
    }
});
