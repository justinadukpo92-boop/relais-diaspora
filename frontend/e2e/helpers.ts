import { expect, Page } from '@playwright/test';

/**
 * Helpers E2E — les tests supposent la stack Docker up (API sur :8080)
 * et le serveur Vite sur :5173 (démarré par playwright.config webServer).
 */

export async function login(page: Page, email: string, password = 'password') {
  await page.goto('/login');
  await page.getByPlaceholder('Adresse email').fill(email);
  await page.getByPlaceholder('Mot de passe').fill(password);
  await page.getByRole('button', { name: 'Recevoir le code OTP' }).click();

  // En dev, l'API expose l'OTP dans la réponse → affiché "Code démo : XXXXXX"
  const otpBox = page.locator('text=Code démo');
  await expect(otpBox).toBeVisible({ timeout: 15_000 });
  const otp = (await otpBox.textContent())?.match(/\d{6}/)?.[0];
  expect(otp, 'OTP démo non affiché — l\'API doit exposer otp en dev').toBeTruthy();

  await page.getByPlaceholder('Code à 6 chiffres').fill(otp!);
  await page.getByRole('button', { name: 'Se connecter' }).click();
}
