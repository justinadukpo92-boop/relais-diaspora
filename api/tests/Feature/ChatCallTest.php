<?php

namespace Tests\Feature;

use App\Models\DetectionAlert;
use App\Models\IntervenantProfile;
use App\Models\Mission;
use App\Models\Offer;
use App\Models\Request as ServiceRequest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ChatCallTest extends TestCase
{
    use RefreshDatabase;

    private function authHeaders(User $user): array
    {
        return ['Authorization' => 'Bearer '.$user->createToken('test')->plainTextToken];
    }

    private function makeMission(): array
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
        $mission = Mission::create(['request_id' => $req->id, 'offer_id' => $offer->id, 'status' => 'in_progress']);

        return [$client, $inter, $mission];
    }

    public function test_message_propre_enregistre_avec_hash(): void
    {
        [$client, , $mission] = $this->makeMission();

        $this->postJson("/api/v1/missions/{$mission->id}/messages", [
            'content' => 'Bonjour, je suis disponible demain matin.',
        ], $this->authHeaders($client))
            ->assertCreated();

        $this->assertDatabaseHas('messages', [
            'mission_id' => $mission->id,
            'sender_id' => $client->id,
        ]);
        $this->assertNotNull(\App\Models\Message::first()->original_hash);
    }

    public function test_message_avec_telephone_bloque_et_alerte(): void
    {
        [$client, , $mission] = $this->makeMission();

        $this->postJson("/api/v1/missions/{$mission->id}/messages", [
            'content' => 'Appelle-moi au +228 90 12 34 56 svp',
        ], $this->authHeaders($client))->assertUnprocessable();

        $this->assertDatabaseMissing('messages', ['mission_id' => $mission->id]);
        $this->assertDatabaseHas('detection_alerts', [
            'user_id' => $client->id,
            'mission_id' => $mission->id,
            'reason' => 'phone',
        ]);
    }

    public function test_message_avec_email_et_whatsapp_bloques(): void
    {
        [$client, , $mission] = $this->makeMission();
        $headers = $this->authHeaders($client);

        $this->postJson("/api/v1/missions/{$mission->id}/messages", [
            'content' => 'mon mail test@example.com',
        ], $headers)->assertUnprocessable();

        $this->app['auth']->forgetGuards();
        $this->postJson("/api/v1/missions/{$mission->id}/messages", [
            'content' => 'add moi sur whatsapp',
        ], $headers)->assertUnprocessable();

        $this->assertSame(2, DetectionAlert::count());
    }

    public function test_messages_reserves_aux_participants(): void
    {
        [, , $mission] = $this->makeMission();
        $stranger = User::factory()->create(['role' => 'client']);

        $this->getJson("/api/v1/missions/{$mission->id}/messages", $this->authHeaders($stranger))
            ->assertForbidden();
        $this->postJson("/api/v1/missions/{$mission->id}/messages", ['content' => 'salut'], $this->authHeaders($stranger))
            ->assertForbidden();
    }

    public function test_historique_retourne_les_messages(): void
    {
        [$client, $inter, $mission] = $this->makeMission();

        $this->postJson("/api/v1/missions/{$mission->id}/messages", ['content' => 'msg1'], $this->authHeaders($client));
        $this->app['auth']->forgetGuards();
        $this->postJson("/api/v1/missions/{$mission->id}/messages", ['content' => 'msg2'], $this->authHeaders($inter));

        $this->app['auth']->forgetGuards();
        $response = $this->getJson("/api/v1/missions/{$mission->id}/messages", $this->authHeaders($client))
            ->assertOk();

        $this->assertCount(2, $response->json());
    }

    public function test_call_token_post_participant(): void
    {
        [$client, , $mission] = $this->makeMission();

        $response = $this->postJson("/api/v1/missions/{$mission->id}/call-token", [], $this->authHeaders($client))
            ->assertOk()
            ->assertJsonStructure(['token', 'url', 'expires_at']);

        // Le JWT contient la room de la mission (payload décodable)
        $payload = json_decode(base64_decode(strtr(explode('.', $response->json('token'))[1], '-_', '+/')), true);
        $this->assertSame('mission_'.$mission->id, $payload['video']['room']);
        $this->assertSame('user_'.$client->id, $payload['sub']);
    }

    public function test_call_token_non_participant_refuse(): void
    {
        [, , $mission] = $this->makeMission();
        $stranger = User::factory()->create(['role' => 'client']);

        $this->postJson("/api/v1/missions/{$mission->id}/call-token", [], $this->authHeaders($stranger))
            ->assertForbidden();
    }
}
