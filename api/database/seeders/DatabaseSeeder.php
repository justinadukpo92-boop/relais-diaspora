<?php

namespace Database\Seeders;

use App\Models\IntervenantProfile;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Comptes de démonstration — mot de passe commun : « password ».
     * Documentés dans le README (section Comptes de démonstration).
     */
    public function run(): void
    {
        $password = Hash::make('password');

        $client = User::factory()->create([
            'name' => 'Client Démo',
            'email' => 'client@relais.demo',
            'phone' => '+228 90 00 00 01',
            'password' => $password,
            'role' => 'client',
            'status' => 'active',
        ]);

        // Intervenant validé : peut proposer des offres.
        $intervenant = User::factory()->create([
            'name' => 'Intervenant Démo',
            'email' => 'intervenant@relais.demo',
            'phone' => '+228 90 00 00 02',
            'password' => $password,
            'role' => 'intervenant',
            'status' => 'active',
        ]);
        IntervenantProfile::create([
            'user_id' => $intervenant->id,
            'validated_at' => now(),
        ]);

        // Intervenant en attente de validation back-office.
        $pending = User::factory()->create([
            'name' => 'Intervenant En Attente',
            'email' => 'intervenant2@relais.demo',
            'phone' => '+228 90 00 00 03',
            'password' => $password,
            'role' => 'intervenant',
            'status' => 'pending',
        ]);
        IntervenantProfile::create(['user_id' => $pending->id]);

        User::factory()->create([
            'name' => 'Responsable Démo',
            'email' => 'responsable@relais.demo',
            'phone' => '+228 90 00 00 04',
            'password' => $password,
            'role' => 'responsable',
            'status' => 'active',
        ]);

        User::factory()->create([
            'name' => 'Admin Démo',
            'email' => 'admin@relais.demo',
            'phone' => '+228 90 00 00 05',
            'password' => $password,
            'role' => 'admin',
            'status' => 'active',
        ]);
    }
}
