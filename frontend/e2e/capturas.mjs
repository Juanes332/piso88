// Rehace las capturas del README con los datos de ejemplo: node e2e/capturas.mjs <carpeta>
import { chromium } from '@playwright/test';

const carpeta = process.argv[2];
if (!carpeta) throw new Error('Falta la carpeta de salida');
const grande = { width: 1280, height: 860 };
const movil = { width: 390, height: 844 };
const tomas = [
  ['hoy', '/', grande],
  ['sistema', '/sistema', grande],
  ['habitos', '/habitos', grande],
  ['tareas', '/tareas', grande],
  ['biblioteca', '/biblioteca', grande],
  ['gastos', '/gastos', grande],
  ['semana', '/semana', grande],
  ['metas', '/metas', grande],
  ['enfoque', '/enfoque', grande],
  ['musica', '/musica', grande, 'Sonando'],
  ['movil-hoy', '/', movil],
  ['movil-habitos', '/habitos', movil],
  ['movil-enfoque', '/enfoque', movil],
];

const nav = await chromium.launch();
const contexto = await nav.newContext({ baseURL: process.env.BASE ?? 'http://localhost:5173' });
const data = { email: 'capturas@ejemplo.com', clave: 'clave-larga-1' };
if (!(await contexto.request.post('/api/registro', { data })).ok()) {
  const r = await contexto.request.post('/api/sesion', { data });
  if (!r.ok()) throw new Error(`No se pudo entrar: ${r.status()}`);
}
const tomar = async ([nombre, ruta, tamano, pestana]) => {
  const pag = await contexto.newPage();
  await pag.setViewportSize(tamano);
  await pag.goto(ruta);
  await pag.locator('h1').first().waitFor();
  if (pestana) await pag.getByRole('button', { name: pestana, exact: true }).click();
  // La franja de «datos de ejemplo» tapa el diseño; el README ya lo avisa.
  await pag.getByText('Son datos de ejemplo, no se guardan.').evaluate((e) => e.parentElement.remove());
  await pag.evaluate(() => document.fonts.ready);
  await pag.waitForTimeout(1500);
  await pag.screenshot({ path: `${carpeta}/${nombre}.png` });
  await pag.close();
};
// De cuatro en cuatro: más pestañas a la vez dejan las escenas a medio pintar.
for (let i = 0; i < tomas.length; i += 4) await Promise.all(tomas.slice(i, i + 4).map(tomar));
await nav.close();
