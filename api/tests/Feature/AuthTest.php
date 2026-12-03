<?php

namespace Tests\Feature;

use App\Models\IntervenantProfile;
use App\Models\OtpCode;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_client_devient_actif(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Awa Client',
            'email' => 'awa@example.com',
            'phone' => '+228 90 11 22 33',
            'password' => 'motdepasse123',
            'role' => 'client',
        ]);

        $response->assertCreated()
            ->assertJsonPath('email', 'awa@example.com')
            ->assertJsonPath('role', 'client')
            ->assertJsonPath('status', 'active');
    }

    public function test_register_intervenant_reste_pending_avec_profil(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Kofi Inter',
            'email' => 'kofi@example.com',
            'phone' => '+228 90 11 22 44',
            'password' => 'motdepasse123',
            'role' => 'intervenant',
        ]);

        $response->assertCreated()->assertJsonPath('status', 'pending');

        $this->assertDatabaseHas('intervenant_profiles', [
            'user_id' => $response->json('id'),
        ]);
    }

    public function test_register_rejette_email_en_doublon(): void
    {
        User::factory()->create(['email' => 'doublon@example.com']);

        $this->postJson('/api/v1/auth/register', [
            'name' => 'Autre',
            'email' => 'doublon@example.com',
            'phone' => '+228 90 11 22 55',
            'password' => 'motdepasse123',
            'role' => 'client',
        ])->assertUnprocessable()->assertJsonValidationErrors('email');
    }

    public function test_login_mauvais_mot_de_passe_retourne_401(): void
    {
        User::factory()->create(['email' => 'u@example.com', 'password' => 'secret123']);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'u@example.com',
            'password' => 'mauvais',
        ])->assertUnauthorized();
    }

    public function test_login_retourne_un_otp_simule(): void
    {
        User::factory()->create(['email' => 'u@example.com', 'password' => 'secret123']);

        $response = $this->postJson('/api/v1/auth/login', [
            'email' => 'u@example.com',
            'password' => 'secret123',
        ]);

        $response->assertOk()->assertJsonStructure(['otp']);
        $this->assertMatchesRegularExpression('/^[0-9]{6}$/', $response->json('otp'));
        $this->assertDatabaseCount('otp_codes', 1);
    }

    public function test_verify_otp_mauvais_code_incremente_les_tentatives(): void
    {
        $user = User::factory()->create(['email' => 'u@example.com']);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'u@example.com',
            'password' => 'password',
        ]);

        $this->postJson('/api/v1/auth/verify-otp', [
            'email' => 'u@example.com',
            'code' => '000000',
        ])->assertUnprocessable();

        $this->assertSame(1, OtpCode::where('email', 'u@example.com')->first()->attempts);
    }

    public function test_verify_otp_valide_emet_un_token_fonctionnel(): void
    {
        User::factory()->create(['email' => 'u@example.com', 'password' => 'secret123']);

        $otp = $this->postJson('/api/v1/auth/login', [
            'email' => 'u@example.com',
            'password' => 'secret123',
        ])->json('otp');

        $response = $this->postJson('/api/v1/auth/verify-otp', [
            'email' => 'u@example.com',
            'code' => $otp,
        ]);

        $response->assertOk()->assertJsonStructure(['token', 'user']);

        $this->getJson('/api/v1/auth/me', [
            'Authorization' => 'Bearer '.$response->json('token'),
        ])->assertOk()->assertJsonPath('email', 'u@example.com');
    }

    public function test_otp_expire_est_refuse(): void
    {
        $user = User::factory()->create(['email' => 'u@example.com']);

        OtpCode::create([
            'email' => 'u@example.com',
            'code_hash' => Hash::make('123456'),
            'attempts' => 0,
            'expires_at' => now()->subMinute(),
        ]);

        $this->postJson('/api/v1/auth/verify-otp', [
            'email' => 'u@example.com',
            'code' => '123456',
        ])->assertUnprocessable();
    }

    public function test_me_sans_token_retourne_401(): void
    {
        $this->getJson('/api/v1/auth/me')->assertUnauthorized();
    }

    public function test_logout_revoque_le_token(): void
    {
        User::factory()->create(['email' => 'u@example.com', 'password' => 'secret123']);

        $otp = $this->postJson('/api/v1/auth/login', [
            'email' => 'u@example.com',
            'password' => 'secret123',
        ])->json('otp');

        $token = $this->postJson('/api/v1/auth/verify-otp', [
            'email' => 'u@example.com',
            'code' => $otp,
        ])->json('token');

        $this->postJson('/api/v1/auth/logout', [], [
            'Authorization' => 'Bearer '.$token,
        ])->assertNoContent();

        // Le guard Sanctum met l'utilisateur en cache entre requêtes du même test.
        $this->app['auth']->forgetGuards();

        $this->getJson('/api/v1/auth/me', [
            'Authorization' => 'Bearer '.$token,
        ])->assertUnauthorized();
    }
}
