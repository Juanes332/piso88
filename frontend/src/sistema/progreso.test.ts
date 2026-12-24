import { expect, test } from 'vitest';
import { novedades, type Progreso } from './progreso';

const base: Progreso = { xp: 50, mision: false, cobrada: false, daño: 10, debilitado: false, cerrada: false };

test('subir de nivel, completar la misión y debilitar al guardián se anuncian una vez', () => {
  const ahora = { ...base, xp: 65, mision: true, daño: 200, debilitado: true };
  const n = novedades(base, ahora);
  expect(n).toMatchObject({ xp: 15, golpe: 190, subeNivel: true });
  expect(n.anuncios.map(([t]) => t)).toEqual(['Nivel 2', 'Misión diaria lista', 'El guardián cayó']);
  expect(novedades(ahora, ahora).anuncios).toEqual([]);
});
test('un ascenso de rango reemplaza al aviso de nivel', () => {
  expect(novedades({ ...base, xp: 539 }, { ...base, xp: 540 }).anuncios[0]?.[0]).toBe('Ascenso a rango D');
});
test('deshacer no celebra nada', () => {
  expect(novedades({ ...base, xp: 65 }, base)).toEqual({ xp: 0, golpe: 0, subeNivel: false, anuncios: [] });
});
