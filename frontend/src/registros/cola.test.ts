import { beforeEach, expect, test, vi } from 'vitest';
import { Fallo } from '@/compartido/fallo';
import { crearCola } from './cola';
import { type Cambios, fundir, type Crudos } from './dominio';
import type { Memoria } from './puertos';

/** Un servidor de mentira que aplica de verdad y falla cuando se le pide. */
function servidor() {
  const s = {
    crudos: {} as Crudos,
    fallos: [] as Fallo[],
    listar: async () => s.crudos,
    aplicar: async (lotes: readonly Cambios[]) => {
      const f = s.fallos.shift();
      if (f) throw f;
      if (lotes.some((l) => 'malo' in l)) throw new Fallo('invalido', 'No vale');
      s.crudos = lotes.reduce(fundir, s.crudos);
    },
  };
  return s;
}
const guardado = new Map<string, readonly Cambios[]>();
const memoria: Memoria = {
  recoger: (p) => guardado.get(p) ?? [],
  recordar: (p, l) => void guardado.set(p, l),
};
const montar = (s = servidor()) => {
  const avisos = { alVaciar: vi.fn(), alFallar: vi.fn(), alCortarse: vi.fn() };
  const cola = crearCola({ almacen: s, memoria, ...avisos, esperar: async () => {} });
  cola.abrir('ana');
  return { s, cola, ...avisos };
};
beforeEach(() => guardado.clear());

test('guarda en orden, aunque haya cortes', async () => {
  const { s, cola, alVaciar, alCortarse } = montar();
  s.fallos.push(new Fallo('sin_conexion', ''), new Fallo('interno', ''));
  cola.meter({ a: { n: 1 } });
  cola.meter({ a: { n: 2 } });
  await vi.waitFor(() => expect(alVaciar).toHaveBeenCalled());
  expect(s.crudos).toEqual({ a: { id: 'a', n: 2 } });
  expect(alCortarse).toHaveBeenCalledOnce();
  expect(guardado.get('ana')).toEqual([]);
});
test('un cambio rechazado no arrastra a los demás', async () => {
  const { s, cola, alVaciar, alFallar } = montar();
  s.fallos.push(new Fallo('sin_conexion', ''));
  for (const id of ['a', 'malo', 'b']) cola.meter({ [id]: { n: 1 } });
  await vi.waitFor(() => expect(alVaciar).toHaveBeenCalled());
  expect(Object.keys(s.crudos)).toEqual(['a', 'b']);
  expect(alFallar).toHaveBeenCalledOnce();
});
test('lo pendiente sobrevive a una recarga y a una sesión caducada', async () => {
  const antes = montar();
  antes.s.fallos.push(new Fallo('sin_sesion', ''));
  antes.cola.meter({ a: { n: 1 } });
  await vi.waitFor(() => expect(antes.alFallar).toHaveBeenCalled());
  const despues = montar();
  await vi.waitFor(() => expect(despues.alVaciar).toHaveBeenCalled());
  expect(despues.s.crudos).toEqual({ a: { id: 'a', n: 1 } });
});
test('lo pendiente de una persona no llega a la cuenta de otra', async () => {
  const { s, cola } = montar();
  s.fallos.push(new Fallo('sin_sesion', ''));
  cola.meter({ a: { n: 1 } });
  await Promise.resolve();
  cola.abrir('beto');
  cola.meter({ b: { n: 1 } });
  await vi.waitFor(() => expect(s.crudos).toEqual({ b: { id: 'b', n: 1 } }));
  expect(guardado.get('ana')).toEqual([{ a: { n: 1 } }]);
});
