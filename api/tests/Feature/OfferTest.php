<?php

namespace Tests\Feature;

use App\Models\IntervenantProfile;
use App\Models\Mission;
use App\Models\Offer;
use App\Models\Request as ServiceRequest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OfferTest extends TestCase
{
    use RefreshDatabase;

    private function authHeaders(User $user): array
    {
        return ['Authorization' => 'Bearer '.$user->createToken('test')->plainTextToken];
    }

    private function validatedIntervenant(): User
    {
        $user = User::factory()->create(['role' => 'intervenant']);
        IntervenantProfile::create([
            'user_id' => $user->id,
            'validated_at' => now(),
        ]);

        return $user;
    }

    private function publishedRequest(User $client): ServiceRequest
    {
        return ServiceRequest::create([
            'client_id' => $client->id,
            'type' => 'service',
            'title' => 'Réparation fuite',
            'description' => 'Fuite sous l\'évier.',
            'budget_xof' => 15000,
            'location' => 'Cotonou',
            'status' => 'published',
        ]);
    }

    private function offerPayload(): array
    {
        return ['price_xof' => 12000, 'delay_hours' => 24, 'message' => 'Disponible demain'];
    }

    public function test_intervenant_non_valide_ne_peut_pas_offrir(): void
    {
        $inter = User::factory()->create(['role' => 'intervenant']); // profil sans validated_at
        $client = User::factory()->create(['role' => 'client']);
        $req = $this->publishedRequest($client);

        $this->postJson("/api/v1/requests/{$req->id}/offers", $this->offerPayload(), $this->authHeaders($inter))
            ->assertForbidden();
    }

    public function test_client_ne_peut_pas_offrir(): void
    {
        $client = User::factory()->create(['role' => 'client']);
        $req = $this->publishedRequest($client);

        $this->postJson("/api/v1/requests/{$req->id}/offers", $this->offerPayload(), $this->authHeaders($client))
            ->assertForbidden();
    }

    public function test_intervenant_valide_peut_proposer(): void
    {
        $inter = $this->validatedIntervenant();
        $client = User::factory()->create(['role' => 'client']);
        $req = $this->publishedRequest($client);

        $this->postJson("/api/v1/requests/{$req->id}/offers", $this->offerPayload(), $this->authHeaders($inter))
            ->assertCreated()
            ->assertJsonPath('status', 'pending')
            ->assertJsonPath('intervenant_id', $inter->id);
    }

    public function test_double_offre_meme_intervenant_refusee(): void
    {
        $inter = $this->validatedIntervenant();
        $client = User::factory()->create(['role' => 'client']);
        $req = $this->publishedRequest($client);
        $headers = $this->authHeaders($inter);

        $this->postJson("/api/v1/requests/{$req->id}/offers", $this->offerPayload(), $headers)->assertCreated();

        $this->app['auth']->forgetGuards();
        $this->postJson("/api/v1/requests/{$req->id}/offers", $this->offerPayload(), $headers)
            ->assertConflict();
    }

    public function test_lister_offres_reserve_au_proprietaire(): void
    {
        $client = User::factory()->create(['role' => 'client']);
        $other = User::factory()->create(['role' => 'client']);
        $inter = $this->validatedIntervenant();
        $req = $this->publishedRequest($client);

        Offer::create([
            'request_id' => $req->id,
            'intervenant_id' => $inter->id,
            'price_xof' => 12000,
            'delay_hours' => 24,
            'status' => 'pending',
        ]);

        $this->app['auth']->forgetGuards();
        $this->getJson("/api/v1/requests/{$req->id}/offers", $this->authHeaders($client))
            ->assertOk()->assertJsonCount(1);

        $this->app['auth']->forgetGuards();
        $this->getJson("/api/v1/requests/{$req->id}/offers", $this->authHeaders($other))
            ->assertForbidden();
    }

    public function test_accept_cree_mission_paiement_et_code(): void
    {
        $client = User::factory()->create(['role' => 'client']);
        $inter = $this->validatedIntervenant();
        $inter2 = $this->validatedIntervenant();
        $req = $this->publishedRequest($client);

        $o1 = Offer::create(['request_id' => $req->id, 'intervenant_id' => $inter->id, 'price_xof' => 12000, 'delay_hours' => 24, 'status' => 'pending']);
        $o2 = Offer::create(['request_id' => $req->id, 'intervenant_id' => $inter2->id, 'price_xof' => 13000, 'delay_hours' => 48, 'status' => 'pending']);

        $response = $this->postJson("/api/v1/offers/{$o1->id}/accept", [], $this->authHeaders($client));

        $response->assertCreated()->assertJsonPath('status', 'assigned');

        $this->assertDatabaseHas('missions', ['request_id' => $req->id, 'offer_id' => $o1->id]);
        $this->assertDatabaseHas('delivery_codes', ['mission_id' => $response->json('id')]);
        $this->assertDatabaseHas('payments', ['mission_id' => $response->json('id'), 'amount_xof' => 12000, 'status' => 'initiated']);
        $this->assertSame('accepted', $o1->fresh()->status);
        $this->assertSame('rejected', $o2->fresh()->status);
        $this->assertSame('assigned', $req->fresh()->status);
    }

    public function test_accept_par_non_proprietaire_refuse(): void
    {
        $client = User::factory()->create(['role' => 'client']);
        $other = User::factory()->create(['role' => 'client']);
        $inter = $this->validatedIntervenant();
        $req = $this->publishedRequest($client);
        $offer = Offer::create(['request_id' => $req->id, 'intervenant_id' => $inter->id, 'price_xof' => 12000, 'delay_hours' => 24, 'status' => 'pending']);

        $this->postJson("/api/v1/offers/{$offer->id}/accept", [], $this->authHeaders($other))
            ->assertForbidden();
        $this->assertSame(0, Mission::count());
    }

    public function test_accept_deux_fois_refuse(): void
    {
        $client = User::factory()->create(['role' => 'client']);
        $inter = $this->validatedIntervenant();
        $req = $this->publishedRequest($client);
        $offer = Offer::create(['request_id' => $req->id, 'intervenant_id' => $inter->id, 'price_xof' => 12000, 'delay_hours' => 24, 'status' => 'pending']);
        $headers = $this->authHeaders($client);

        $this->postJson("/api/v1/offers/{$offer->id}/accept", [], $headers)->assertCreated();

        $this->app['auth']->forgetGuards();
        $this->postJson("/api/v1/offers/{$offer->id}/accept", [], $headers)->assertConflict();
    }

    public function test_reject_offre(): void
    {
        $client = User::factory()->create(['role' => 'client']);
        $inter = $this->validatedIntervenant();
        $req = $this->publishedRequest($client);
        $offer = Offer::create(['request_id' => $req->id, 'intervenant_id' => $inter->id, 'price_xof' => 12000, 'delay_hours' => 24, 'status' => 'pending']);

        $this->postJson("/api/v1/offers/{$offer->id}/reject", [], $this->authHeaders($client))
            ->assertOk();

        $this->assertSame('rejected', $offer->fresh()->status);
        $this->assertSame('published', $req->fresh()->status);
    }
}
