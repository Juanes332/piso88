import { expect, test } from 'vitest';
import { fundir, inverso } from './dominio';

const antes = {
  d1: { id: 'd1', kind: 'dia', water: 3, note: 'hola' },
  n1: { id: 'n1', kind: 'nota', t: 'a' },
};

test('fundir conserva lo no tocado, null borra y no altera el original', () => {
  const copia = structuredClone(antes);
  expect(fundir(antes, { d1: { water: 4, note: null }, n1: null, n2: { kind: 'nota', t: 'b' } })).toEqual({
    d1: { id: 'd1', kind: 'dia', water: 4 },
    n2: { id: 'n2', kind: 'nota', t: 'b' },
  });
  expect(antes).toEqual(copia);
});

test('deshacer devuelve todo a como estaba', () => {
  const cambios = { d1: { water: 4, note: null, mood: 2 }, n1: null, n2: { kind: 'nota', t: 'b' } };
  expect(fundir(fundir(antes, cambios), inverso(antes, cambios))).toEqual(antes);
});
