import { test as setup, expect, APIRequestContext } from '@playwright/test';

const API = 'http://localhost:8080/api/v1';

async function apiToken(request: APIRequestContext, email: string) {
  const login = await request.post(`${API}/auth/login`, {
    data: { email, password: 'password' },
  });
  expect(login.ok(), `login ${email}`).toBeTruthy();
  const { otp } = await login.json();
  expect(otp, 'OTP non exposé — auth.otp.expose_in_dev requis').toBeTruthy();

  const verify = await request.post(`${API}/auth/verify-otp`, {
    data: { email, code: otp },
  });
  expect(verify.ok(), `verify-otp ${email}`).toBeTruthy();
  return (await verify.json()).token as string;
}

// Garantit qu'une mission existe pour le client de démo :
// demande → offre intervenant → acceptation (crée mission + paiement + code).
// Indépendant du seeder : rejouable après migrate:fresh --seed.
setup('creer une mission de démo via API', async ({ request }) => {
  const clientToken = await apiToken(request, 'client@relais.demo');
  const intervenantToken = await apiToken(request, 'intervenant@relais.demo');

  const client = { headers: { Authorization: `Bearer ${clientToken}` } };
  const intervenant = { headers: { Authorization: `Bearer ${intervenantToken}` } };

  const req = await request.post(`${API}/requests`, {
    ...client,
    data: {
      type: 'service',
      title: 'Mission E2E',
      description: 'Demande créée par la suite E2E',
      budget_xof: 25000,
      location: 'Lomé',
    },
  });
  expect(req.ok(), 'création demande').toBeTruthy();
  const requestId = (await req.json()).id;

  const offer = await request.post(`${API}/requests/${requestId}/offers`, {
    ...intervenant,
    data: { price_xof: 20000, delay_hours: 48 },
  });
  expect(offer.ok(), 'création offre').toBeTruthy();
  const offerId = (await offer.json()).id;

  const accept = await request.post(`${API}/offers/${offerId}/accept`, client);
  expect(accept.ok(), 'acceptation offre → mission').toBeTruthy();
});
