import { CLAVE, cuenta, emailNuevo, expect, guardado, test } from './apoyo';

test('crear cuenta, estrenar el piso, salir y volver a entrar', async ({ page }) => {
  const email = emailNuevo();
  await page.goto('/metas');
  await expect(page).toHaveURL(/\/entrar/);
  await page.getByRole('button', { name: 'Quiero mudarme' }).click();
  await page.getByLabel(/correo/i).fill(email);
  await page
    .getByLabel(/contraseña/i)
    .first()
    .fill(CLAVE);
  await page.locator('form button.b').click();
  await expect(page).toHaveURL(/\/metas/);

  await page.getByRole('button', { name: 'Empezar el mío' }).click();
  await page.getByLabel('Tu nombre (opcional)').fill('Ana');
  await page.getByRole('button', { name: 'Empezar', exact: true }).click();
  await expect(page.locator('#demo')).toHaveCount(0);
  await page.getByRole('link', { name: 'Hoy' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText(', Ana');
  await expect(page.locator('#cr button')).toHaveCount(3);
  await guardado(page);

  await page.getByRole('button', { name: 'Ajustes' }).click();
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page).toHaveURL(/\/entrar/);
  await page.goto('/');
  await expect(page).toHaveURL(/\/entrar/);

  await page.getByLabel(/correo/i).fill(email);
  await page
    .getByLabel(/contraseña/i)
    .first()
    .fill('otra-clave-mala');
  await page.locator('form button.b').click();
  await expect(page.getByRole('alert')).toBeVisible();
  await page
    .getByLabel(/contraseña/i)
    .first()
    .fill(CLAVE);
  await page.locator('form button.b').click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText(', Ana');
});

test('cambiar la contraseña cierra las otras sesiones', async ({ page, browser, baseURL }) => {
  const email = await cuenta(page);
  const otro = await browser.newPage({ baseURL });
  expect((await otro.request.post('/api/sesion', { data: { email, clave: CLAVE } })).ok()).toBe(true);

  await page.goto('/');
  await page.getByRole('button', { name: 'Ajustes' }).click();
  await page.getByRole('button', { name: 'Cambiar contraseña' }).click();
  await page.getByLabel('Contraseña actual').fill(CLAVE);
  await page.getByLabel(/Contraseña nueva/).fill('otra-clave-larga');
  await page.getByRole('button', { name: 'Guardar', exact: true }).last().click();
  await expect(page.locator('#toast')).toContainText('Contraseña cambiada');

  expect((await page.request.get('/api/registros')).status()).toBe(200);
  expect((await otro.request.get('/api/registros')).status()).toBe(401);
  await otro.close();
});
