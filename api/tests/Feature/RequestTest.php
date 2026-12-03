<?php

namespace Tests\Feature;

use App\Models\Request as ServiceRequest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RequestTest extends TestCase
{
    use RefreshDatabase;

    private function authHeaders(User $user): array
    {
        return ['Authorization' => 'Bearer '.$user->createToken('test')->plainTextToken];
    }

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'type' => 'service',
            'title' => 'Réparation fuite robinet',
            'description' => 'Fuite sous l\'évier de la cuisine.',
            'budget_xof' => 15000,
            'location' => 'Cotonou, Haie Vive',
        ], $overrides);
    }

    public function test_client_peut_publier_une_demande(): void
    {
        $client = User::factory()->create(['role' => 'client']);

        $this->postJson('/api/v1/requests', $this->payload(), $this->authHeaders($client))
            ->assertCreated()
            ->assertJsonPath('status', 'published')
            ->assertJsonPath('client_id', $client->id);
    }

    public function test_intervenant_ne_peut_pas_publier(): void
    {
        $inter = User::factory()->create(['role' => 'intervenant']);

        $this->postJson('/api/v1/requests', $this->payload(), $this->authHeaders($inter))
            ->assertForbidden();
    }

    public function test_publish_valide_les_champs(): void
    {
        $client = User::factory()->create(['role' => 'client']);

        $this->postJson('/api/v1/requests', ['type' => 'inconnu'], $this->authHeaders($client))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['type', 'title', 'description', 'budget_xof', 'location']);
    }

    public function test_index_client_ne_voit_que_ses_demandes(): void
    {
        $client = User::factory()->create(['role' => 'client']);
        $other = User::factory()->create(['role' => 'client']);

        ServiceRequest::create([...$this->payload(), 'client_id' => $client->id, 'status' => 'published']);
        ServiceRequest::create([...$this->payload(), 'client_id' => $other->id, 'status' => 'published']);

        $response = $this->getJson('/api/v1/requests', $this->authHeaders($client))->assertOk();

        $this->assertCount(1, $response->json());
        $this->assertSame($client->id, $response->json()[0]['client_id']);
    }

    public function test_index_intervenant_ne_voit_que_les_publiees(): void
    {
        $inter = User::factory()->create(['role' => 'intervenant']);
        $client = User::factory()->create(['role' => 'client']);

        ServiceRequest::create([...$this->payload(), 'client_id' => $client->id, 'status' => 'published']);
        ServiceRequest::create([...$this->payload(), 'client_id' => $client->id, 'status' => 'assigned']);
        ServiceRequest::create([...$this->payload(), 'client_id' => $client->id, 'status' => 'cancelled']);

        $response = $this->getJson('/api/v1/requests', $this->authHeaders($inter))->assertOk();

        $this->assertCount(1, $response->json());
        $this->assertSame('published', $response->json()[0]['status']);
    }

    public function test_show_proprietaire_et_intervenant_ok(): void
    {
        $client = User::factory()->create(['role' => 'client']);
        $inter = User::factory()->create(['role' => 'intervenant']);
        $other = User::factory()->create(['role' => 'client']);

        $req = ServiceRequest::create([...$this->payload(), 'client_id' => $client->id, 'status' => 'published']);

        // Le guard Sanctum met l'utilisateur en cache entre requêtes du même test.
        $this->app['auth']->forgetGuards();
        $this->getJson("/api/v1/requests/{$req->id}", $this->authHeaders($client))->assertOk();

        $this->app['auth']->forgetGuards();
        $this->getJson("/api/v1/requests/{$req->id}", $this->authHeaders($inter))->assertOk();

        $this->app['auth']->forgetGuards();
        $this->getJson("/api/v1/requests/{$req->id}", $this->authHeaders($other))->assertForbidden();
    }

    public function test_routes_exigent_une_authentification(): void
    {
        $this->getJson('/api/v1/requests')->assertUnauthorized();
        $this->postJson('/api/v1/requests', [])->assertUnauthorized();
    }
}
