import { expect, test } from 'vitest';
import { alternar, anadir, desdeLineas, listaDeCompra, pendientes } from './dominio';

const its = [
  { t: 'Pan', ok: true },
  { t: 'Leche', ok: false },
];

test('añade varios separados por comas', () => {
  expect(anadir(its, ' huevos, , café')).toEqual([
    ...its,
    { t: 'Huevos', ok: false },
    { t: 'Café', ok: false },
  ]);
  expect(anadir(its, ' , ')).toEqual(its);
});
test('marca uno y quita lo marcado', () => {
  expect(alternar(its, 1).every((x) => x.ok)).toBe(true);
  expect(pendientes(its)).toEqual([{ t: 'Leche', ok: false }]);
});
test('editar por líneas conserva las marcas', () => {
  expect(desdeLineas(its, 'Leche\n\n Pan \nArroz')).toEqual([
    { t: 'Leche', ok: false },
    { t: 'Pan', ok: true },
    { t: 'Arroz', ok: false },
  ]);
});
test('reconoce la lista de la compra por su nombre', () => {
  const lista = (id: string, t: string) => ({ id, kind: 'chk' as const, t, its: [] });
  expect(listaDeCompra([lista('a', 'Viaje'), lista('b', 'compra del mes')])?.id).toBe('b');
});
