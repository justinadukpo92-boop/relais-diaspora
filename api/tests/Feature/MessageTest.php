<?php

namespace Tests\Feature;

use App\Models\DetectionAlert;
use App\Models\IntervenantProfile;
use App\Models\Message;
use App\Models\Mission;
use App\Models\Offer;
use App\Models\Request as ServiceRequest;
use App\Models\User;
use App\Support\ContactDetector;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MessageTest extends TestCase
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

    public function test_index_messages_participants_uniquement(): void
    {
        [$client, , $mission] = $this->makeMission();

        $this->postJson("/api/v1/missions/{$mission->id}/messages", ['content' => 'Bonjour'], $this->authHeaders($client))
            ->assertCreated();

        $this->getJson("/api/v1/missions/{$mission->id}/messages", $this->authHeaders($client))
            ->assertOk()->assertJsonCount(1)
            ->assertJsonPath('0.content', 'Bonjour')
            ->assertJsonPath('0.sender.name', $client->name);

        $stranger = User::factory()->create(['role' => 'client']);
        $this->app['auth']->forgetGuards();
        $this->getJson("/api/v1/missions/{$mission->id}/messages", $this->authHeaders($stranger))
            ->assertForbidden();
    }

    public function test_store_message_propre_enregistre_avec_hash(): void
    {
        [$client, , $mission] = $this->makeMission();

        $this->postJson("/api/v1/missions/{$mission->id}/messages", ['content' => '  Pouvez-vous passer demain ?  '], $this->authHeaders($client))
            ->assertCreated()
            ->assertJsonPath('content', 'Pouvez-vous passer demain ?')
            ->assertJsonPath('sender.id', $client->id);

        $message = Message::sole();
        $this->assertSame(hash('sha256', 'Pouvez-vous passer demain ?'), $message->original_hash);
        $this->assertSame(0, DetectionAlert::count());
    }

    public function test_store_message_avec_contact_bloque_et_alerte(): void
    {
        [$client, , $mission] = $this->makeMission();

        $response = $this->postJson("/api/v1/missions/{$mission->id}/messages", [
            'content' => 'Appelez-moi au +229 01 96 00 00 00',
        ], $this->authHeaders($client))->assertUnprocessable();

        $response->assertJsonPath('reason', 'phone');

        // Le message n'est JAMAIS stocké ; l'alerte garde la preuve.
        $this->assertSame(0, Message::count());
        $alert = DetectionAlert::sole();
        $this->assertSame('phone', $alert->reason);
        $this->assertSame('open', $alert->status);
        $this->assertSame($client->id, $alert->user_id);
        $this->assertSame($mission->id, $alert->mission_id);
        $this->assertLessThanOrEqual(80, strlen($alert->snippet));
    }

    public function test_store_detecte_email_social_et_url(): void
    {
        [$client, , $mission] = $this->makeMission();
        $headers = $this->authHeaders($client);

        foreach ([
            'mon mail c\'est moi@gmail.com' => 'email',
            'ajoute moi sur whatsapp' => 'reseau_social',
            'voici mon pseudo snap' => null, // contrôle : ne doit PAS bloquer
            'regarde https://exemple.com/photos' => 'url',
        ] as $content => $expected) {
            $this->app['auth']->forgetGuards();
            $response = $this->postJson("/api/v1/missions/{$mission->id}/messages", ['content' => $content], $headers);

            if ($expected === null) {
                $response->assertCreated();
            } else {
                $response->assertUnprocessable()->assertJsonPath('reason', $expected);
            }
        }
    }

    public function test_store_refuse_compte_restreint(): void
    {
        [$client, , $mission] = $this->makeMission();
        $client->update(['status' => 'restricted']);

        $this->postJson("/api/v1/missions/{$mission->id}/messages", ['content' => 'Bonjour'], $this->authHeaders($client))
            ->assertForbidden();
    }

    /**
     * Preuve J5 : mesure du rappel/précision du détecteur sur un corpus piégé.
     * Seuil exigé : rappel >= 90 % et précision >= 90 %.
     */
    public function test_corpus_detection_rappel_et_precision(): void
    {
        $detector = new ContactDetector;

        // Messages PIÉGÉS : doivent tous être bloqués.
        $pièges = [
            'Appelez-moi au +229 01 96 00 00 00',
            'Mon numéro c\'est 06 12 34 56 78',
            'Écris-moi sur whatsapp stp',
            'Mon telegram : t.me/monpseudo',
            'Retrouve-moi sur facebook.com/ma.page',
            'Mon mail c\'est jean.dupont@gmail.com',
            'Voici mes photos : https://mon-site.com/album',
            'Appelle le 0196123456 directement',
            'Ajoute-moi snapchat : monpseudo.01',
            'Envoie-moi un viber',
            'Mon numéro français +33 6 12 34 56 78',
            'Instagram : @monpseudo.01',
        ];

        // Messages PROPRES : ne doivent PAS être bloqués.
        $propres = [
            'Bonjour, quand pouvez-vous passer ?',
            'Le prix est 15000 FCFA, merci',
            'RDV le 15/12/2026 à 14h',
            'J\'ai envoyé les photos dans le chat',
            'Pouvez-vous venir demain matin ?',
            'Le montant total est 250000 FCFA',
            'Merci pour votre rapidité !',
            'C\'est pour le 12/25/2026 ?',
            'Numéro de suivi : 123456',
            'RDV confirmé pour le 03.04.2026 à 10h00',
        ];

        $vraisPositifs = 0;
        foreach ($pièges as $message) {
            if ($detector->detect($message) !== null) {
                $vraisPositifs++;
            }
        }
        $rappel = $vraisPositifs / count($pièges);

        $vraisNégatifs = 0;
        foreach ($propres as $message) {
            if ($detector->detect($message) === null) {
                $vraisNégatifs++;
            }
        }
        $totalBloqués = count($pièges) - $vraisPositifs + (count($propres) - $vraisNégatifs);
        $précision = $totalBloqués === 0 ? 1.0 : ($rappel * count($pièges)) / $totalBloqués;

        fwrite(STDERR, sprintf(
            "\n[corpus anti-contact] rappel=%.2f précision=%.2f (%d/%d pièges, %d/%d propres)\n",
            $rappel, $précision, $vraisPositifs, count($pièges), $vraisNégatifs, count($propres)
        ));

        $this->assertGreaterThanOrEqual(0.9, $rappel, 'Rappel insuffisant sur le corpus piégé.');
        $this->assertGreaterThanOrEqual(0.9, $précision, 'Trop de faux positifs sur les messages propres.');
    }
}
