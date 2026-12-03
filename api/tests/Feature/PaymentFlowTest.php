<?php

namespace Tests\Feature;

use App\Models\IntervenantProfile;
use App\Models\Mission;
use App\Models\Offer;
use App\Models\Payment;
use App\Models\PaymentEvent;
use App\Models\Request as ServiceRequest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PaymentFlowTest extends TestCase
{
    use RefreshDatabase;

    private function authHeaders(User $user): array
    {
        return ['Authorization' => 'Bearer '.$user->createToken('test')->plainTextToken];
    }

    private function makePayment(): array
    {
        $client = User::factory()->create(['role' => 'client']);
        $inter = User::factory()->create(['role' => 'intervenant']);
        IntervenantProfile::create(['user_id' => $inter->id, 'validated_at' => now()]);

        $req = ServiceRequest::create([
            'client_id' => $client->id, 'type' => 'service', 'title' => 'T',
            'description' => 'D', 'budget_xof' => 10000, 'location' => 'Cotonou', 'status' => 'assigned',
        ]);
        $offer = Offer::create([
            'request_id' => $req->id, 'intervenant_id' => $inter->id,
            'price_xof' => 10000, 'delay_hours' => 24, 'status' => 'accepted',
        ]);
        $mission = Mission::create(['request_id' => $req->id, 'offer_id' => $offer->id, 'status' => 'assigned']);
        $payment = Payment::create(['mission_id' => $mission->id, 'amount_xof' => 10000, 'status' => 'initiated']);

        return [$client, $inter, $mission, $payment];
    }

    public function test_initier_paiement_ok(): void
    {
        [$client, , $mission, $payment] = $this->makePayment();

        $this->postJson('/api/v1/payments', [
            'mission_id' => $mission->id,
            'amount_xof' => 10000,
        ], $this->authHeaders($client))
            ->assertCreated()
            ->assertJsonPath('status', 'awaiting_funds');
    }

    public function test_montant_different_refuse(): void
    {
        [$client, , $mission] = $this->makePayment();

        $this->postJson('/api/v1/payments', [
            'mission_id' => $mission->id,
            'amount_xof' => 9999,
        ], $this->authHeaders($client))->assertUnprocessable();
    }

    public function test_non_client_ne_peut_pas_initiier(): void
    {
        [, $inter, $mission] = $this->makePayment();

        $this->postJson('/api/v1/payments', [
            'mission_id' => $mission->id,
            'amount_xof' => 10000,
        ], $this->authHeaders($inter))->assertForbidden();
    }

    private function webhookCall(array $payload, ?string $secret = null): \Illuminate\Testing\TestResponse
    {
        $body = json_encode($payload);
        $ts = time();
        $sig = hash_hmac('sha256', $ts.'.'.$body, $secret ?? config('services.psp.webhook_secret'));

        return $this->call('POST', '/api/v1/webhooks/psp', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_X_SIGNATURE' => $sig,
            'HTTP_X_TIMESTAMP' => (string) $ts,
        ], $body);
    }

    public function test_webhook_signature_invalide_401(): void
    {
        [, , , $payment] = $this->makePayment();
        $payment->update(['status' => 'awaiting_funds']);

        $this->webhookCall(['event_id' => 'e1', 'payment_id' => $payment->id, 'status' => 'success'], 'mauvais-secret')
            ->assertUnauthorized();
        $this->assertSame('awaiting_funds', $payment->fresh()->status);
    }

    public function test_webhook_success_met_en_sequestre_et_idempotent(): void
    {
        [, , , $payment] = $this->makePayment();
        $payment->update(['status' => 'awaiting_funds']);

        $payload = ['event_id' => 'evt-1', 'payment_id' => $payment->id, 'status' => 'success'];

        $this->webhookCall($payload)->assertAccepted();
        $this->assertSame('escrowed', $payment->fresh()->status);

        // Rejeu du même event_id : acquitté mais sans effet ni doublon.
        $this->webhookCall($payload)->assertAccepted();
        $this->assertSame(1, PaymentEvent::where('payment_id', $payment->id)->where('type', 'webhook_received')->count());
        $this->assertSame('escrowed', $payment->fresh()->status);
    }

    public function test_webhook_echec_retourne_initiated(): void
    {
        [, , , $payment] = $this->makePayment();
        $payment->update(['status' => 'awaiting_funds']);

        $this->webhookCall(['event_id' => 'evt-f', 'payment_id' => $payment->id, 'status' => 'failure'])
            ->assertAccepted();

        $this->assertSame('initiated', $payment->fresh()->status);
    }

    public function test_litige_ouvre_et_passe_disputed(): void
    {
        [$client, , , $payment] = $this->makePayment();
        $payment->update(['status' => 'escrowed']);

        $this->postJson("/api/v1/payments/{$payment->id}/dispute", ['reason' => 'Prestation non faite'], $this->authHeaders($client))
            ->assertCreated();

        $this->assertSame('disputed', $payment->fresh()->status);
        $this->assertDatabaseHas('disputes', ['payment_id' => $payment->id, 'opened_by' => $client->id]);

        // Second litige refusé
        $this->app['auth']->forgetGuards();
        $this->postJson("/api/v1/payments/{$payment->id}/dispute", ['reason' => 'Encore'], $this->authHeaders($client))
            ->assertConflict();
    }
}
