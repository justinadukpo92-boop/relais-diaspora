import { test, expect } from '@playwright/test';

test('API : le chat bloque les numéros de téléphone', async ({ request }) => {
  // 1. Connexion (simulée)
  const loginResponse = await request.post('http://localhost:8080/api/v1/auth/login', {
    data: { email: 'client@relais.demo', password: 'password' }
  });
  const loginData = await loginResponse.json();
  
  // 2. Validation OTP (on récupère le code dans la réponse)
  const otpResponse = await request.post('http://localhost:8080/api/v1/auth/verify-otp', {
    data: { email: 'client@relais.demo', code: loginData.otp }
  });
  const otpData = await otpResponse.json();
  const token = otpData.token;

  // 3. Envoi d'un message avec un numéro (doit être bloqué)
  const messageResponse = await request.post('http://localhost:8080/api/v1/missions/1/messages', {
    headers: { Authorization: `Bearer ${token}` },
    data: { content: 'Appelle-moi au 90 12 34 56' }
  });

  // 4. Vérifier que l'API répond 422 (bloqué)
  expect(messageResponse.status()).toBe(422);
  const errorData = await messageResponse.json();
  expect(errorData.message).toContain('bloqué');
});