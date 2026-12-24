import { expect, test } from 'vitest';
import { abrirPiso } from '@/piso/dominio';
import { buscarEn } from './dominio';

const piso = abrirPiso({
  a: { id: 'a', kind: 'item', type: 'tarea', t: 'Pagar', tags: ['Jardín'] },
  'd2026-01-01': { id: 'd2026-01-01', kind: 'dia', d: '2026-01-01', gr: 'el jardin' },
});
test('encuentra sin importar tildes ni mayúsculas, y en campos secundarios', () => {
  expect(buscarEn(piso, 'JARDÍN').map((h) => [h.que, h.texto, h.dia])).toEqual([
    ['Agenda', 'Pagar', ''],
    ['Diario', 'el jardin', '2026-01-01'],
  ]);
});
test('no busca con una sola letra', () => expect(buscarEn(piso, 'a')).toEqual([]));
