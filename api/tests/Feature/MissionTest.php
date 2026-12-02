<?php

namespace Tests\Feature;

use App\Models\DeliveryCode;
use App\Models\IntervenantProfile;
use App\Models\Mission;
use App\Models\Offer;
use App\Models\Payment;
use App\Models\Request as ServiceRequest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class MissionTest extends TestCase
{
    use RefreshDatabase;

    private function authHeaders(User $user): array
    {
        return ['Authorization' => 'Bearer '.$user->createToken('test')->plainTextToken];
    }

    /** Monte la chaîne complète : client → demande → offre acceptée → mission. */
    private function makeMission(string $missionStatus = 'assigned', string $paymentStatus = 'escrowed'): array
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
            'request_id' => $req->id, 'offer_id' => $offer->id, 'status' => $missionStatus,
        ]);
        $payment = Payment::create([
            'mission_id' => $mission->id, 'amount_xof' => 10000, 'status' => $paymentStatus,
        ]);
        DeliveryCode::create([
            'mission_id' => $mission->id,
            'code_hash' => Hash::make('123456'),
            'code_enc' => '123456',
        ]);

        return [$client, $inter, $req, $offer, $mission, $payment];
    }

    public function test_index_filtre_par_role(): void
    {
        [$client, $inter] = $this->makeMission();

        $this->getJson('/api/v1/missions', $this->authHeaders($client))
            ->assertOk()->assertJsonCount(1);

        $this->app['auth']->forgetGuards();
        $this->getJson('/api/v1/missions', $this->authHeaders($inter))
            ->assertOk()->assertJsonCount(1);

        $other = User::factory()->create(['role' => 'client']);
        $this->app['auth']->forgetGuards();
        $this->getJson('/api/v1/missions', $this->authHeaders($other))
            ->assertOk()->assertJsonCount(0);
    }

    public function test_show_participant_ok_avec_contremission_sans_contacts(): void
    {
        [$client, $inter, , , $mission] = $this->makeMission();

        $response = $this->getJson("/api/v1/missions/{$mission->id}", $this->authHeaders($client))->assertOk();

        $response->assertJsonPath('counterparty.name', $inter->name);
        $this->assertArrayNotHasKey('email', $response->json('counterparty'));
        $this->assertArrayNotHasKey('phone', $response->json('counterparty'));
    }

    public function test_show_non_participant_refuse(): void
    {
        [, , , , $mission] = $this->makeMission();
        $stranger = User::factory()->create(['role' => 'client']);

        $this->getJson("/api/v1/missions/{$mission->id}", $this->authHeaders($stranger))
            ->assertForbidden();
    }

    public function test_steps_respectent_la_machine_a_etats(): void
    {
        [, $inter, , , $mission] = $this->makeMission('assigned');
        $headers = $this->authHeaders($inter);

        // assigned → in_progress OK
        $this->postJson("/api/v1/missions/{$mission->id}/steps", ['status' => 'in_progress'], $headers)
            ->assertCreated();
        $this->assertSame('in_progress', $mission->fresh()->status);

        // in_progress → delivered : saut de preuve interdit
        $this->app['auth']->forgetGuards();
        $this->postJson("/api/v1/missions/{$mission->id}/steps", ['status' => 'delivered'], $headers)
            ->assertConflict();

        // in_progress → proof_deposited sans photo ni note : 422
        $this->app['auth']->forgetGuards();
        $this->postJson("/api/v1/missions/{$mission->id}/steps", ['status' => 'proof_deposited'], $headers)
            ->assertUnprocessable();

        // avec note : OK
        $this->app['auth']->forgetGuards();
        $this->postJson("/api/v1/missions/{$mission->id}/steps", ['status' => 'proof_deposited', 'note' => 'Photo avant/après'], $headers)
            ->assertCreated();
        $this->assertSame('proof_deposited', $mission->fresh()->status);
    }

    public function test_steps_reserve_a_l_intervenant(): void
    {
        [$client, , , , $mission] = $this->makeMission('assigned');

        $this->postJson("/api/v1/missions/{$mission->id}/steps", ['status' => 'in_progress'], $this->authHeaders($client))
            ->assertForbidden();
    }

    public function test_delivery_code_intervenant_seulement(): void
    {
        [$client, $inter, , , $mission] = $this->makeMission();

        $this->getJson("/api/v1/missions/{$mission->id}/delivery-code", $this->authHeaders($client))
            ->assertForbidden();

        $this->app['auth']->forgetGuards();
        $response = $this->getJson("/api/v1/missions/{$mission->id}/delivery-code", $this->authHeaders($inter))
            ->assertOk()->assertJsonPath('code', '123456');

        $this->assertNotNull($mission->deliveryCode->fresh()->revealed_at);
    }

    public function test_cancel_mission_assigned_avec_remboursement(): void
    {
        [$client, , , , $mission, $payment] = $this->makeMission('assigned', 'escrowed');

        $this->postJson("/api/v1/missions/{$mission->id}/cancel", [], $this->authHeaders($client))
            ->assertOk();

        $this->assertSame('cancelled', $mission->fresh()->status);
        $this->assertSame('cancelled', $mission->request->fresh()->status);
        $this->assertSame('refunded', $payment->fresh()->status);
    }

    public function test_cancel_mission_avancee_refuse(): void
    {
        [$client, , , , $mission] = $this->makeMission('in_progress');

        $this->postJson("/api/v1/missions/{$mission->id}/cancel", [], $this->authHeaders($client))
            ->assertConflict();
    }

    public function test_confirm_livraison_avec_code(): void
    {
        [$client, , , , $mission, $payment] = $this->makeMission('delivered', 'escrowed');

        // mauvais code → 422
        $this->postJson("/api/v1/payments/{$payment->id}/confirm", ['code' => '999999'], $this->authHeaders($client))
            ->assertUnprocessable();

        $this->app['auth']->forgetGuards();
        $this->postJson("/api/v1/payments/{$payment->id}/confirm", ['code' => '123456'], $this->authHeaders($client))
            ->assertOk();

        $this->assertSame('confirmed', $mission->fresh()->status);
        $this->assertSame('payout_sent', $payment->fresh()->status);
        $this->assertNotNull($mission->deliveryCode->fresh()->used_at);
    }

    public function test_confirm_reception_par_intervenant(): void
    {
        [, $inter, , , $mission, $payment] = $this->makeMission('confirmed', 'awaiting_confirmation');

        $this->postJson("/api/v1/payments/{$payment->id}/confirm", [], $this->authHeaders($inter))
            ->assertOk();

        $this->assertSame('closed', $payment->fresh()->status);
    }
}
