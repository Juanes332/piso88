import { secciones } from '../src/marco/secciones';
import { cuenta, expect, test } from './apoyo';

test('todas las secciones abren sin errores y caben en la pantalla', async ({ page }) => {
  test.slow();
  await cuenta(page);
  await page.goto('/');
  for (const { to, nombre } of secciones) {
    const enlace = page
      .getByRole('navigation', { name: 'Secciones' })
      .getByRole('link', { name: nombre, exact: true });
    await enlace.click();
    await expect(enlace).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('main h1').first()).toBeVisible();
    const sobra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(sobra, `${to} se sale de la pantalla`).toBeLessThanOrEqual(0);
  }
});
test('una dirección desconocida ofrece volver', async ({ page }) => {
  await page.goto('/no-existe');
  await expect(page.getByRole('heading', { name: 'Este piso no existe' })).toBeVisible();
});
