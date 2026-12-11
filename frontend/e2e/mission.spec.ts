import { test, expect } from '@playwright/test';

// Ces tests tournent avec la session client stockée (projet 'client',
// storageState généré par auth.setup.ts) — pas de login OTP par test.

test.describe('Parcours mission client', () => {
  test('accueil liste les demandes, accès au suivi mission', async ({ page }) => {
    await page.goto('/home');
    await expect(page.getByText('Mes demandes')).toBeVisible();

    // La mission de démo #2 (créée via API) doit apparaître
    const missionLink = page.locator('a[href^="/mission/"]').first();
    await expect(missionLink).toBeVisible({ timeout: 15_000 });
    await missionLink.click();

    await expect(page).toHaveURL(/\/mission\/\d+/);
    await expect(page.getByText('Suivi de mission')).toBeVisible();
    await expect(page.getByText('Avancement')).toBeVisible();
  });

  test('le panneau chat s\'ouvre depuis le suivi mission', async ({ page }) => {
    await page.goto('/home');
    const missionLink = page.locator('a[href^="/mission/"]').first();
    await expect(missionLink).toBeVisible({ timeout: 15_000 });
    await missionLink.click();

    await page.getByRole('button', { name: /Ouvrir le chat/ }).click();
    // ChatPanel : zone de saisie + envoi (même si le back /messages n'existe pas encore)
    await expect(page.getByPlaceholder(/message/i)).toBeVisible({ timeout: 10_000 });
  });

  test('le panneau appel s\'ouvre et affiche un état propre sans backend', async ({ page }) => {
    await page.goto('/home');
    const missionLink = page.locator('a[href^="/mission/"]').first();
    await expect(missionLink).toBeVisible({ timeout: 15_000 });
    await missionLink.click();

    await page.getByRole('button', { name: /Appeler/ }).click();
    // CallPanel gère l'absence d'endpoint call-token sans crash
    await expect(page.locator('body')).not.toContainText('Application error');
  });
});
