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

    private const SECRET = 'test-psp-secret';

    protected function setUp(): void
    {
        parent::setUp();
        config(['services.psp.webhook_secret' => self::SECRET]);
    }

    private function authHeaders(User $user): array
    {
        return ['Authorization' => 'Bearer '.$user->createToken('test')->plainTextToken];
    }

    private function makeMission(string $paymentStatus = 'initiated'): array
    {
        $client = User::factory()->create(['role' => 'client']);
        $inter = User::factory()->create(['role' => 'intervenant']);
        IntervenantProfile::create(['user_id' => $inter->id, 'validated_at' => now()]);

        $req = ServiceRequest::create([
            'client_id' => $client->id, 'type' => 'service', 'title' => 'Test',
            'description' => 'Desc', 'budget_xof' => 10000, 'location' => 'Cotonou',
            'status' => 'assigned',
        ]);
        $offer = Offer::create([
            'request_id' => $req->id, 'intervenant_id' => $inter->id,
            'price_xof' => 10000, 'delay_hours' => 24, 'status' => 'accepted',
        ]);
        $mission = Mission::create([
            'request_id' => $req->id, 'offer_id' => $offer->id, 'status' => 'assigned',
        ]);
        $payment = Payment::create([
            'mission_id' => $mission->id, 'amount_xof' => 10000, 'status' => $paymentStatus,
        ]);

        return [$client, $inter, $mission, $payment];
    }

    /** POST /webhooks/psp signé comme le ferait le PSP. */
    private function webhook(array $payload, ?int $timestamp = null, ?string $secret = null): array
    {
        $timestamp ??= time();
        $body = json_encode($payload);
        $signature = hash_hmac('sha256', $timestamp.'.'.$body, $secret ?? self::SECRET);

        return [
            'headers' => [
                'HTTP_X_TIMESTAMP' => (string) $timestamp,
                'HTTP_X_SIGNATURE' => $signature,
                'CONTENT_TYPE' => 'application/json',
            ],
            'content' => $body,
        ];
    }

    public function test_initier_paiement_par_le_client(): void
    {
        [$client, , $mission, $payment] = $this->makeMission();

        $this->postJson('/api/v1/payments', [
            'mission_id' => $mission->id, 'amount_xof' => 10000,
        ], $this->authHeaders($client))
            ->assertCreated()
            ->assertJsonPath('status', 'awaiting_funds');

        $this->assertSame('awaiting_funds', $payment->fresh()->status);
        $this->assertDatabaseHas('payment_events', ['payment_id' => $payment->id, 'type' => 'payment_initiated']);
    }

    public function test_initier_montant_faux_refuse(): void
    {
        [$client, , $mission] = $this->makeMission();

        $this->postJson('/api/v1/payments', [
            'mission_id' => $mission->id, 'amount_xof' => 1,
        ], $this->authHeaders($client))->assertUnprocessable();
    }

    public function test_initier_reserve_au_client_et_unique(): void
    {
        [$client, $inter, $mission, $payment] = $this->makeMission('awaiting_funds');

        // L'intervenant ne paie pas
        $this->app['auth']->forgetGuards();
        $this->postJson('/api/v1/payments', [
            'mission_id' => $mission->id, 'amount_xof' => 10000,
        ], $this->authHeaders($inter))->assertForbidden();

        // Déjà awaiting_funds → 409
        $this->app['auth']->forgetGuards();
        $this->postJson('/api/v1/payments', [
            'mission_id' => $mission->id, 'amount_xof' => 10000,
        ], $this->authHeaders($client))->assertConflict();
    }

    public function test_webhook_funds_received_approve_le_sequestre(): void
    {
        [, , , $payment] = $this->makeMission('awaiting_funds');

        $request = $this->webhook([
            'event_id' => 'evt_001', 'payment_id' => $payment->id, 'event' => 'funds_received',
        ]);

        $this->call('POST', '/api/v1/webhooks/psp', [], [], [], $request['headers'], $request['content'])
            ->assertStatus(202)
            ->assertJsonPath('payment_status', 'escrowed');

        $this->assertSame('escrowed', $payment->fresh()->status);
        $this->assertSame(2, PaymentEvent::where('payment_id', $payment->id)->count()); // webhook_received + funds_received
    }

    public function test_webhook_signature_invalide_ou_expiree_refusee(): void
    {
        [, , , $payment] = $this->makeMission('awaiting_funds');
        $payload = ['event_id' => 'evt_002', 'payment_id' => $payment->id, 'event' => 'funds_received'];

        // mauvaise signature
        $bad = $this->webhook($payload, null, 'mauvais-secret');
        $this->call('POST', '/api/v1/webhooks/psp', [], [], [], $bad['headers'], $bad['content'])
            ->assertUnauthorized();

        // timestamp trop vieux (rejeu)
        $old = $this->webhook($payload, time() - 3600);
        $this->call('POST', '/api/v1/webhooks/psp', [], [], [], $old['headers'], $old['content'])
            ->assertUnauthorized();

        $this->assertSame('awaiting_funds', $payment->fresh()->status);
        $this->assertSame(0, PaymentEvent::count());
    }

    public function test_webhook_rejeu_idempotent(): void
    {
        [, , , $payment] = $this->makeMission('awaiting_funds');
        $payload = ['event_id' => 'evt_replay', 'payment_id' => $payment->id, 'event' => 'funds_received'];

        $request = $this->webhook($payload);
        $this->call('POST', '/api/v1/webhooks/psp', [], [], [], $request['headers'], $request['content'])->assertStatus(202);
        $this->call('POST', '/api/v1/webhooks/psp', [], [], [], $request['headers'], $request['content'])
            ->assertOk()->assertJsonPath('status', 'duplicate');

        $this->assertSame('escrowed', $payment->fresh()->status);
        // 2 events (webhook_received + funds_received), pas de doublon au rejeu
        $this->assertSame(2, PaymentEvent::where('payment_id', $payment->id)->count());
    }

    public function test_webhook_echec_fonds_retour_initiated(): void
    {
        [, , , $payment] = $this->makeMission('awaiting_funds');

        $request = $this->webhook([
            'event_id' => 'evt_fail', 'payment_id' => $payment->id, 'event' => 'funds_failed',
        ]);
        $this->call('POST', '/api/v1/webhooks/psp', [], [], [], $request['headers'], $request['content'])
            ->assertStatus(202)->assertJsonPath('payment_status', 'initiated');

        $this->assertDatabaseHas('payment_events', ['payment_id' => $payment->id, 'type' => 'funds_failed']);
    }

    public function test_webhook_payout_puis_confirmation_intervenant(): void
    {
        [, , , $payment] = $this->makeMission('payout_sent');

        $request = $this->webhook([
            'event_id' => 'evt_payout', 'payment_id' => $payment->id, 'event' => 'payout_sent',
        ]);
        $this->call('POST', '/api/v1/webhooks/psp', [], [], [], $request['headers'], $request['content'])
            ->assertStatus(202)->assertJsonPath('payment_status', 'awaiting_confirmation');
    }

    public function test_ouverture_litige(): void
    {
        [$client, , , $payment] = $this->makeMission('escrowed');

        $this->postJson("/api/v1/payments/{$payment->id}/dispute", ['reason' => 'Prestation non conforme'], $this->authHeaders($client))
            ->assertCreated();

        $this->assertSame('disputed', $payment->fresh()->status);
        $this->assertDatabaseHas('disputes', ['payment_id' => $payment->id, 'reason' => 'Prestation non conforme']);
        $this->assertDatabaseHas('payment_events', ['payment_id' => $payment->id, 'type' => 'dispute_opened']);

        // Un second litige est refusé
        $this->app['auth']->forgetGuards();
        $this->postJson("/api/v1/payments/{$payment->id}/dispute", ['reason' => 'Encore'], $this->authHeaders($client))
            ->assertConflict();
    }
}
