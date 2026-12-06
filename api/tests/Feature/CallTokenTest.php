<?php

namespace Tests\Feature;

use App\Models\IntervenantProfile;
use App\Models\Mission;
use App\Models\Offer;
use App\Models\Request as ServiceRequest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CallTokenTest extends TestCase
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

        return [$client, $inter, $mission];
    }

    private function decodeJwt(string $token): array
    {
        $parts = explode('.', $token);
        $this->assertCount(3, $parts);
        return json_decode(base64_decode(strtr($parts[1], '-_', '+/')), true);
    }

    public function test_call_token_participant_avec_room_isolee(): void
    {
        config(['services.livekit.api_key' => 'devkey', 'services.livekit.api_secret' => 'devsecret']);
        [$client, , $mission] = $this->makeMission();

        $response = $this->postJson("/api/v1/missions/{$mission->id}/call-token", [], $this->authHeaders($client))
            ->assertOk()
            ->assertJsonStructure(['token', 'url', 'expires_at']);

        $payload = $this->decodeJwt($response->json('token'));

        // Room strictement isolée par mission — jamais de room générique
        $this->assertSame('mission_'.$mission->id, $payload['video']['room']);
        $this->assertTrue($payload['video']['roomJoin']);
        $this->assertSame('devkey', $payload['iss']);
        $this->assertSame('user_'.$client->id, $payload['sub']);
        $this->assertGreaterThan(time(), $payload['exp']);

        // Signature HMAC-SHA256 valide
        [$h, $p, $s] = explode('.', $response->json('token'));
        $expected = rtrim(strtr(base64_encode(hash_hmac('sha256', "$h.$p", 'devsecret', true)), '+/', '-_'), '=');
        $this->assertSame($expected, $s);
    }

    public function test_call_token_non_participant_refuse(): void
    {
        [, , $mission] = $this->makeMission();
        $stranger = User::factory()->create(['role' => 'client']);

        $this->postJson("/api/v1/missions/{$mission->id}/call-token", [], $this->authHeaders($stranger))
            ->assertForbidden();
    }

    public function test_call_token_compte_restreint_refuse(): void
    {
        [$client, , $mission] = $this->makeMission();
        $client->update(['status' => 'restricted']);

        $this->postJson("/api/v1/missions/{$mission->id}/call-token", [], $this->authHeaders($client))
            ->assertForbidden();
    }
}
