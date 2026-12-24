import { expect, test } from 'vitest';
import { artistasFavoritos, minutosPorInstrumento, registroPorDia } from './calculos';
import { esquemaEscucha, esquemaPractica } from './dominio';
import { enlaceSeguro, nombreDelSitio } from './enlaces';

const escucha = (id: string, d: string, ts: number, a = '') =>
  esquemaEscucha.parse({ id, kind: 'esc', d, ts, t: id, a });

test('ordena los artistas por escuchas y olvida las que no tienen', () => {
  const e = [
    escucha('1', 'x', 1, 'A'),
    escucha('2', 'x', 2, 'B'),
    escucha('3', 'x', 3, 'B'),
    escucha('4', 'x', 4),
  ];
  expect(artistasFavoritos(e)).toEqual([
    ['B', 2],
    ['A', 1],
  ]);
});
test('agrupa el registro por día, lo más reciente primero', () => {
  const e = [escucha('1', '2026-01-01', 1), escucha('2', '2026-01-02', 5), escucha('3', '2026-01-02', 9)];
  expect(registroPorDia(e).map((g) => [g.dia, g.escuchas.map((x) => x.id)])).toEqual([
    ['2026-01-02', ['3', '2']],
    ['2026-01-01', ['1']],
  ]);
  expect(registroPorDia(e, 1)).toHaveLength(1);
});
test('suma los minutos de cada instrumento', () => {
  const p = ['Voz', 'Piano', 'Voz'].map((ins, i) =>
    esquemaPractica.parse({ id: `${i}`, kind: 'prac', d: 'x', ins, min: 10 }),
  );
  expect(minutosPorInstrumento(p)).toEqual([
    ['Voz', 20],
    ['Piano', 10],
  ]);
});
test('solo acepta enlaces https', () => {
  expect(enlaceSeguro(' https://open.spotify.com/x ')).toBe('https://open.spotify.com/x');
  for (const malo of ['http://a.com', 'javascript:alert(1)', 'https://', '', ' data:text/html,x'])
    expect(enlaceSeguro(malo)).toBe('');
  expect(nombreDelSitio('https://youtu.be/x')).toBe('YouTube');
  expect(nombreDelSitio('https://www.bandcamp.com')).toBe('bandcamp.com');
});
