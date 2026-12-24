import { AJUSTES, cuenta, expect, guardado, guardar, test } from './apoyo';

test('lo que se saca de la cabeza llega a su sección y sigue ahí', async ({ page }) => {
  await cuenta(page);
  await guardar(page, { ...AJUSTES, l: { kind: 'libro', t: 'Mareas', p: 200, r: 10, st: 'leyendo' } });
  await page.goto('/');
  const captura = page.getByLabel('Sácalo de la cabeza');
  for (const frase of [
    'gasté 20 mil en almuerzo',
    'leí 12 páginas',
    'nota: domingos sin planes',
    'Llamar al banco hoy !alta',
  ]) {
    await captura.fill(frase);
    await captura.press('Enter');
    await expect(captura).toHaveValue('');
  }
  await guardado(page);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Llamar al banco', exact: true })).toBeVisible();
  await page.goto('/gastos');
  await expect(page.getByRole('button', { name: /Almuerzo/ })).toBeVisible();
  await page.goto('/biblioteca');
  await expect(page.getByText('22', { exact: false }).first()).toBeVisible();
  await page.goto('/diario');
  await expect(page.getByRole('button', { name: 'Domingos sin planes' })).toBeVisible();
});

test('deshacer devuelve lo borrado', async ({ page }) => {
  await cuenta(page);
  await guardar(page, { ...AJUSTES, n: { kind: 'nota', t: 'No me borres' } });
  await page.goto('/diario');
  await page.getByRole('button', { name: 'No me borres' }).click();
  await page.getByRole('button', { name: 'Eliminar' }).click();
  await expect(page.getByRole('button', { name: 'No me borres' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Deshacer' }).click();
  await expect(page.getByRole('button', { name: 'No me borres' })).toBeVisible();
  await guardado(page);
  await page.reload();
  await expect(page.getByRole('button', { name: 'No me borres' })).toBeVisible();
});

test('lo escrito sin conexión se guarda aunque se cierre la página', async ({ page }) => {
  await cuenta(page);
  await guardar(page, AJUSTES);
  await page.goto('/');
  await page.route('**/api/cambios', (r) => r.abort());
  await page.getByRole('button', { name: 'Un vaso', exact: true }).click();
  await page.getByRole('button', { name: 'Un vaso', exact: true }).click();
  await page.reload();
  await expect(page.locator('.agua b')).toHaveText('2');
  await page.unroute('**/api/cambios');
  await guardado(page);
  const { registros } = await (await page.request.get('/api/registros')).json();
  expect(registros).toContainEqual(expect.objectContaining({ kind: 'dia', water: 2 }));
});

test('otro dispositivo ve los cambios', async ({ page, context }) => {
  await cuenta(page);
  await guardar(page, AJUSTES);
  const otro = await context.newPage();
  await otro.goto('/');
  await page.goto('/');
  await page.getByRole('button', { name: 'Un vaso', exact: true }).click();
  await guardado(page);
  await otro.evaluate(() => window.dispatchEvent(new Event('visibilitychange')));
  await expect(otro.locator('.agua b')).toHaveText('1');
});

test('una copia completa se recupera en otra cuenta', async ({ page, browser, baseURL }) => {
  await cuenta(page);
  await guardar(page, { ...AJUSTES, n: { kind: 'nota', t: 'Viaja conmigo' } });
  await page.goto('/');
  await page.getByRole('button', { name: 'Ajustes' }).click();
  const [copia] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Copia completa' }).click(),
  ]);

  const otra = await browser.newPage({ baseURL });
  await cuenta(otra);
  await otra.goto('/diario');
  await otra.getByRole('button', { name: 'Ajustes' }).click();
  await otra.getByLabel('Recuperar una copia').setInputFiles(await copia.path());
  await expect(otra.getByRole('button', { name: 'Viaja conmigo' })).toBeVisible();
  await otra.close();
});

test('cumplir la misión se anuncia y se cobra una vez', async ({ page }) => {
  await cuenta(page);
  await guardar(page, AJUSTES);
  await page.goto('/');
  await page.waitForFunction(() => document.querySelector('.mq'));
  // La misión corta de quien empieza pide dos cosas de esta lista, según el día.
  const pasos: Record<string, () => Promise<void>> = {
    'Bebe 8 vasos de agua': async () => {
      for (let i = 0; i < 8; i++) await page.getByRole('button', { name: 'Un vaso', exact: true }).click();
    },
    'Anota cómo te sientes': () => page.getByRole('button', { name: 'Bien', exact: true }).click(),
    'Cierra 2 tareas': async () => {
      for (const t of ['Uno', 'Dos']) {
        await page.getByLabel('Sácalo de la cabeza').fill(t);
        await page.getByLabel('Sácalo de la cabeza').press('Enter');
        await page.getByRole('button', { name: `Marcar ${t}` }).click();
      }
    },
    'Registra una canción': async () => {
      await page.getByLabel('Sácalo de la cabeza').fill('escuché Azotea de Clara');
      await page.getByLabel('Sácalo de la cabeza').press('Enter');
    },
    'Enfócate 25 minutos': async () => {
      const d = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format();
      await guardar(page, { [`d${d}`]: { kind: 'dia', d, foc: 25 } });
      await page.reload();
    },
  };
  for (const texto of await page.locator('.mq > div > div').allInnerTexts()) await pasos[texto.trim()]?.();
  await page.getByRole('button', { name: 'Abrir recompensa' }).click();
  await expect(page.getByText('Recompensa recibida.')).toBeVisible();
  await page.getByRole('navigation').getByRole('link', { name: 'Sistema' }).click();
  await expect(page.locator('#crd')).not.toHaveText('0 créditos');
});

test('un enfoque termina en cualquier sección y es solo de quien lo empezó', async ({ page }) => {
  await cuenta(page);
  await guardar(page, AJUSTES);
  await page.clock.install();
  await page.goto('/enfoque');
  await page.locator('#fgo, button.b.g').first().click();
  await page.goto('/metas');
  await page.clock.fastForward('26:00');
  await expect(page.locator('#toast')).toContainText('minutos de enfoque');
  await page.goto('/enfoque');
  await page.getByRole('button', { name: 'Terminar' }).click();
  await page.locator('#fgo, button.b.g').first().click();
  await cuenta(page);
  await guardar(page, AJUSTES);
  await page.goto('/');
  await page.clock.fastForward('30:00');
  await page.waitForTimeout(700);
  const { registros } = await (await page.request.get('/api/registros')).json();
  expect(registros).toHaveLength(1);
});
