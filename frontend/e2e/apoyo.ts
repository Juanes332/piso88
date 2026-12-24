import { test as base, expect, type Page } from '@playwright/test';

export const CLAVE = 'una-clave-larga';
let n = 0;
export const emailNuevo = () => `p${Date.now()}-${process.pid}-${n++}@ejemplo.com`;

/** Prueba que falla si la página deja errores en la consola. */
export const test = base.extend<{ baseURL: string; sinErrores: void }>({
  baseURL: async ({}, use) => use(process.env.BASE_URL ?? ''),
  sinErrores: [
    async ({ page }, use) => {
      const errores: string[] = [];
      page.on('pageerror', (e) => errores.push(e.message));
      page.on('console', (m) => {
        // Las respuestas de error que una prueba provoca a propósito no son fallos de la página.
        if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) errores.push(m.text());
      });
      await use();
      expect(errores).toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

/** Abre una cuenta por la API y deja la sesión puesta en la página. */
export async function cuenta(page: Page, email = emailNuevo()) {
  const r = await page.request.post('/api/registro', { data: { email, clave: CLAVE } });
  expect(r.ok()).toBe(true);
  return email;
}
/** Guarda registros directamente, para llegar a un estado sin repetir pasos. */
export async function guardar(page: Page, registros: Record<string, object>) {
  const cambios = Object.entries(registros).map(([id, parche]) => ({ id, parche }));
  const r = await page.request.post('/api/cambios', { data: { cambios } });
  expect(r.ok(), await r.text()).toBe(true);
}
export const AJUSTES = { cfg: { kind: 'cfg', name: 'Ana', cur: 'COP' } };
/** Espera a que todo lo hecho en la página esté en el servidor. */
export const guardado = (page: Page) =>
  expect
    .poll(() =>
      page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('piso88:pendiente:')).length),
    )
    .toBe(0);
