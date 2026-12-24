import { expect, test } from 'vitest';
import { esquemaEntrada } from '@/agenda/dominio';
import { agendaEnCsv, hacerCopia, leerCopia } from './copias';

const crudos = { cfg: { id: 'cfg', kind: 'cfg', name: 'Ana' }, n1: { id: 'n1', kind: 'nota', t: 'hola' } };

test('una copia se recupera entera, y sobre lo mismo no cambia nada', () => {
  expect(leerCopia(hacerCopia(crudos), {})).toEqual({
    cfg: { kind: 'cfg', name: 'Ana' },
    n1: { kind: 'nota', t: 'hola' },
  });
  expect(leerCopia(hacerCopia(crudos), crudos)).toEqual({});
});
test('descarta fotos que no viajan en la copia', () => {
  const docs = { m: { kind: 'meta', t: 'x', ph: 'blob_viejo' } };
  expect(leerCopia(JSON.stringify({ marea: 1, docs }), {})).toEqual({ m: { kind: 'meta', t: 'x' } });
});
test.each(['no es json', '{}', '{"marea":1,"docs":{"../x":{"kind":"nota"}}}'])('rechaza %s', (texto) => {
  expect(() => leerCopia(texto, {})).toThrow();
});
test('el CSV neutraliza fórmulas y comillas', () => {
  const e = esquemaEntrada.parse({ id: 'a', kind: 'item', type: 'tarea', t: '=1+"1"' });
  expect(agendaEnCsv([e]).split('\r\n')[1]).toBe('"\'=1+""1""","tarea","","","Sin prioridad","","","No"');
});
