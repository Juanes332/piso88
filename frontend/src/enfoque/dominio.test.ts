import { expect, test } from 'vitest';
import { abrirPiso } from '@/piso/dominio';
import {
  despegar,
  enfoqueNuevo,
  minutosHechos,
  pausar,
  recorrido,
  restante,
  siguienteTramo,
  vencio,
} from './dominio';
import { anotarMinutos } from './reglas';

const min = 60_000;
test('cuenta contra la hora de fin y no pierde nada en pausa', () => {
  const e = despegar(enfoqueNuevo(25), 1000);
  expect(restante(e, 1000 + 10 * min)).toBe(15 * 60);
  const quieto = pausar(e, 1000 + 10 * min);
  expect(restante(quieto, 1000 + 500 * min)).toBe(15 * 60);
  expect(despegar(quieto, 900 * min).fin).toBe(915 * min);
});
test('vence una vez y alterna con el descanso', () => {
  const e = despegar(enfoqueNuevo(15), 1);
  expect(vencio(e, 15 * min)).toBe(false);
  expect(vencio(e, 1 + 15 * min)).toBe(true);
  const descanso = siguienteTramo(e);
  expect(vencio(descanso, 99 * min)).toBe(false);
  expect(descanso).toMatchObject({ descanso: true, queda: 300, fin: 0, dur: 15 });
  expect(siguienteTramo(descanso)).toMatchObject({ descanso: false, queda: 900 });
});
test('solo cuentan los minutos completos de enfoque', () => {
  const e = despegar(enfoqueNuevo(25), 1);
  expect(minutosHechos(e, 1 + 3.9 * min)).toBe(3);
  expect(minutosHechos(e, 1 + 80 * min)).toBe(25);
  expect(recorrido(e, 1 + 12.5 * min)).toBe(0.5);
  expect(minutosHechos(despegar(siguienteTramo(e), 1), 1 + 3 * min)).toBe(0);
});
test('suma al día y a la tarea, si aún existe', () => {
  const piso = abrirPiso({
    'd2026-01-02': { id: 'd2026-01-02', kind: 'dia', d: '2026-01-02', foc: 10 },
    a: { id: 'a', kind: 'item', type: 'tarea', t: 'Algo', fm: 5 },
  });
  expect(anotarMinutos(piso, 25, '2026-01-02', 'a')).toEqual({
    'd2026-01-02': { kind: 'dia', d: '2026-01-02', foc: 35 },
    a: { fm: 30 },
  });
  expect(Object.keys(anotarMinutos(piso, 25, '2026-01-02', 'borrada'))).toEqual(['d2026-01-02']);
});
