import { test, expect } from '@playwright/test';

test.describe('Hors connexion (J7)', () => {
  test('la bannière hors connexion apparaît quand le réseau tombe', async ({ page, context }) => {
    // Session client déjà authentifiée via storageState (auth.setup.ts)
    await page.goto('/home');
    await expect(page.getByText(/Bonjour,/)).toBeVisible();

    await context.setOffline(true);
    await expect(page.getByRole('alert').filter({ hasText: /hors connexion/i })).toBeVisible();

    await context.setOffline(false);
    await expect(page.getByRole('alert').filter({ hasText: /hors connexion/i })).toBeHidden();
  });
});
