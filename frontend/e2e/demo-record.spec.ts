import { test, expect, Page } from '@playwright/test';
import { login } from './helpers';

/**
 * Enregistrement vidéo de la démo J8 — Relais Diaspora.
 *
 * Usage : DEMO_VIDEO=1 npx playwright test --project=demo
 * Produit : test-results/<test>/video.webm (convertir en mp4 via ffmpeg).
 *
 * Scénario : landing → login OTP client → demande → offre intervenant →
 * acceptation → séquestre → avancement mission → code de remise →
 * confirmation + avis → chat bloqué anti-contact → alerte responsable.
 *
 * Prérequis : stack Docker up + `php artisan migrate:fresh --seed`.
 */

const CLIENT = 'client@relais.demo';
const INTERVENANT = 'intervenant@relais.demo';
const RESPONSABLE = 'responsable@relais.demo';
const TITLE = 'Courses pour la famille à Lomé';

const pause = (page: Page, ms = 1800) => page.waitForTimeout(ms);

/** Change d'utilisateur : purge la session locale puis login OTP complet. */
async function switchUser(page: Page, email: string) {
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await login(page, email);
}

test.use({
  video: 'on',
  viewport: { width: 1280, height: 800 },
  launchOptions: { slowMo: 350 },
});

test.describe('Démo vidéo J8', () => {
  test('parcours complet client → intervenant → sécurité', async ({ page }) => {
    test.skip(process.env.DEMO_VIDEO !== '1', 'Lancement : DEMO_VIDEO=1 npx playwright test --project=demo');
    test.setTimeout(900_000);

    // ---------- 1. Vitrine ----------
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('sans prendre l\'avion');
    await pause(page, 3500);

    // ---------- 2. Login client (OTP) ----------
    await login(page, CLIENT);
    await expect(page).toHaveURL(/\/home/);
    await pause(page, 2000);

    // ---------- 3. Publication d'une demande ----------
    await page.locator('a[href="/new-request"]').click();
    await page.getByPlaceholder('Ex: Provisions du mois').fill(TITLE);
    await page
      .getByPlaceholder('Détaillez ce dont vous avez besoin...')
      .fill('Courses de provisions et médicaments pour ma famille à Lomé. Livraison au domicile.');
    await page.getByPlaceholder('15000').fill('15000');
    await page.getByPlaceholder('Quartier ou point de repère').fill('Bé');
    await pause(page, 1000);
    await page.getByRole('button', { name: /Publier la demande/ }).click();
    await expect(page).toHaveURL(/\/home/);
    await pause(page, 2500);

    // ---------- 4. Détail demande : aucune offre ----------
    await page.locator('a', { hasText: TITLE }).first().click();
    await expect(page.getByText('Aucune offre pour le moment')).toBeVisible({ timeout: 15_000 });
    await pause(page, 3000);

    // ---------- 5. Intervenant : proposition d'offre ----------
    await switchUser(page, INTERVENANT);
    await expect(page).toHaveURL(/\/intervenant/);
    await pause(page, 2000);

    const card = page
      .locator('div.rounded-xl', { hasText: TITLE })
      .filter({ has: page.getByRole('button', { name: 'Proposer une offre' }) })
      .last();
    await card.getByRole('button', { name: 'Proposer une offre' }).click();
    // Le formulaire ouvert est unique sur la page — locators page-level
    // (la carte ne contient plus le bouton après ouverture → re-résolution piégée).
    await page.getByPlaceholder('Votre prix (FCFA)').fill('12000');
    await page.getByPlaceholder('Délai estimé (heures)').fill('24');
    await page.getByPlaceholder('Message (optionnel)').fill('Je connais bien le quartier, passage tous les jours.');
    await pause(page, 800);
    await page.getByRole('button', { name: "Envoyer l'offre" }).click();
    await pause(page, 3000);

    // ---------- 6. Client : acceptation + séquestre ----------
    await switchUser(page, CLIENT);
    await expect(page).toHaveURL(/\/home/);
    await pause(page, 1500);

    await page.locator('a', { hasText: TITLE }).first().click();
    const acceptBtn = page.getByRole('button', { name: 'Accepter cette offre' });
    await expect(acceptBtn).toBeVisible({ timeout: 15_000 });
    await pause(page, 2500);
    await acceptBtn.click();
    // → redirection mission créée
    await expect(page).toHaveURL(/\/mission\/\d+/, { timeout: 15_000 });
    await expect(page.getByText('Suivi de mission')).toBeVisible();
    await pause(page, 2500);

    // Paiement séquestre
    await page.getByRole('button', { name: /Simuler le paiement/ }).click();
    await expect(page.getByText('Fonds séquestrés')).toBeVisible({ timeout: 15_000 });
    await pause(page, 3000);

    // ---------- 7. Intervenant : avancement + code de remise ----------
    await switchUser(page, INTERVENANT);
    await expect(page).toHaveURL(/\/intervenant/);
    await pause(page, 1500);

    await page.locator('a[href^="/intervenant-mission/"]').first().click();
    await expect(page.getByText('Détail de la mission')).toBeVisible();
    await pause(page, 2000);

    await page.getByRole('button', { name: 'Marquer en cours' }).click();
    await pause(page, 1800);

    await page.getByPlaceholder(/Note : photo du reçu/).fill('Courses effectuées au marché, reçu photographié.');
    await page.getByRole('button', { name: 'Déposer la preuve' }).click();
    await pause(page, 1800);

    await page.getByRole('button', { name: 'Je suis en route' }).click();
    await pause(page, 1800);

    await page.getByRole('button', { name: 'Marquer comme livré' }).click();
    await pause(page, 2000);

    await page.getByRole('button', { name: 'Afficher le code de remise client' }).click();
    const codeEl = page.locator('p.text-4xl.font-mono');
    await expect(codeEl).toBeVisible({ timeout: 10_000 });
    const deliveryCode = (await codeEl.textContent())?.trim() ?? '';
    await pause(page, 3500);

    // ---------- 8. Client : code de remise + confirmation ----------
    await switchUser(page, CLIENT);
    await expect(page).toHaveURL(/\/home/);
    await pause(page, 1500);

    await page.locator('a[href^="/mission/"]').first().click();
    await expect(page.getByText('Suivi de mission')).toBeVisible({ timeout: 15_000 });

    const codeInput = page.getByPlaceholder('••••••');
    if (await codeInput.isVisible()) {
      await codeInput.fill(deliveryCode);
      await page.getByRole('button', { name: 'Confirmer', exact: true }).click();
      await expect(page.getByText('Remise confirmée')).toBeVisible({ timeout: 15_000 });
      await pause(page, 2500);
    }

    // ---------- 9. Chat : tentative de contournement ----------
    await page.getByRole('button', { name: /Ouvrir le chat/ }).click();
    await page.getByPlaceholder('Votre message…').fill('Bonjour, ajoute-moi sur WhatsApp +228 90 12 34 56');
    await page.getByRole('button', { name: '➤' }).click();
    await expect(page.getByText(/coordonnées personnelles/i).first()).toBeVisible({ timeout: 10_000 });
    await pause(page, 3500);
    await page.getByRole('button', { name: '←' }).first().click(); // fermer le chat
    await pause(page, 1000);

    // ---------- 10. Responsable : alerte ----------
    await switchUser(page, RESPONSABLE);
    await expect(page).toHaveURL(/\/responsable/);
    await pause(page, 2500);

    const handleBtn = page.getByRole('button', { name: 'Marquer comme traitée' }).first();
    if (await handleBtn.isVisible()) {
      await handleBtn.click();
      await pause(page, 2000);
    }

    // ---------- 11. Chute : retour vitrine ----------
    await page.goto('/');
    await pause(page, 4000);
  });
});
