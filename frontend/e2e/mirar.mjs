// Fotografía una ruta en desarrollo: node e2e/mirar.mjs <ruta> <salida.png> [email] [ancho] [selector]
// Con selector, baja hasta ese elemento y fotografía solo la ventana.
import { chromium } from '@playwright/test';

const [, , ruta, salida, email = 'mirar@ejemplo.com', ancho = '1280', selector] = process.argv;
const nav = await chromium.launch();
const pag = await nav.newPage({
  baseURL: process.env.BASE ?? 'http://localhost:5173',
  viewport: { width: Number(ancho), height: 900 },
});
const data = { email, clave: 'clave-larga-1' };
if (!(await pag.request.post('/api/registro', { data })).ok()) {
  const r = await pag.request.post('/api/sesion', { data });
  if (!r.ok()) throw new Error(`No se pudo entrar: ${r.status()} ${await r.text()}`);
}
pag.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log('consola:', m.text()));
pag.on('pageerror', (e) => console.log('excepción:', e.message));
await pag.goto(ruta);
await pag.locator('h1').first().waitFor();
if (selector) await pag.locator(selector).first().scrollIntoViewIfNeeded();
await pag.waitForTimeout(800);
await pag.screenshot({ path: salida, fullPage: !selector });
await nav.close();
