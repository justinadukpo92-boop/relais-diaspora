import { test as setup, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { login } from './helpers';

const authDir = './e2e/.auth';
mkdirSync(authDir, { recursive: true });

// Login une seule fois par rôle : les endpoints auth sont throttlés à 10 req/min,
// refaire le flux OTP dans chaque test ferait échouer la suite (429).
setup('authenticate client', async ({ page }) => {
  await login(page, 'client@relais.demo');
  await expect(page).toHaveURL(/\/home/);
  await page.context().storageState({ path: `${authDir}/client.json` });
});

setup('authenticate intervenant', async ({ page }) => {
  await login(page, 'intervenant@relais.demo');
  await expect(page).toHaveURL(/\/intervenant/);
  await page.context().storageState({ path: `${authDir}/intervenant.json` });
});
