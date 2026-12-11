import { test, expect } from '@playwright/test';
import { login } from './helpers';

test.describe('Authentification', () => {
  test('login client complet : credentials → OTP → accueil', async ({ page }) => {
    await login(page, 'client@relais.demo');
    await expect(page).toHaveURL(/\/home/);
    await expect(page.getByText(/Bonjour,/)).toBeVisible();
  });

  test('login intervenant → accueil intervenant', async ({ page }) => {
    await login(page, 'intervenant@relais.demo');
    await expect(page).toHaveURL(/\/intervenant/);
  });

  test('mauvais mot de passe → message d\'erreur', async ({ page }) => {
    await page.goto('/login');
    await page.getByPlaceholder('Adresse email').fill('client@relais.demo');
    await page.getByPlaceholder('Mot de passe').fill('mauvais');
    await page.getByRole('button', { name: 'Recevoir le code OTP' }).click();
    await expect(page.locator('.bg-red-50')).toBeVisible({ timeout: 15_000 });
  });
});
