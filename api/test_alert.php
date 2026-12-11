<?php

require __DIR__ . '/vendor/autoload.php';

use App\Models\DetectionAlert;
use App\Models\User;
use App\Models\Mission;
use App\Services\ContactDetector;

// 1. On simule un utilisateur et une mission (on prend le premier de la base)
$user = User::first();
$mission = Mission::first();

if (!$user || !$mission) {
    die("Erreur : il faut des données en base (lance les seeders).\n");
}

// 2. On simule un message avec un contact
$detector = new ContactDetector();
$text = "Appelle-moi au 90 12 34 56";
$analysis = $detector->analyze($text);

// 3. On crée l'alerte comme le ferait le contrôleur
if ($analysis['is_blocked']) {
    DetectionAlert::create([
        'user_id' => $user->id,
        'mission_id' => $mission->id,
        'reason' => $analysis['alerts'][0]['type'],
        'snippet' => substr($text, 0, 255),
        'status' => 'open',
    ]);
    echo "Alerte créée avec succès !\n";
} else {
    echo "Le message n'a pas été bloqué.\n";
}

// 4. On vérifie dans la base
$count = DetectionAlert::count();
echo "Nombre total d'alertes en base : " . $count . "\n";
$lastAlert = DetectionAlert::latest('id')->first();
if ($lastAlert) {
    echo "Dernière alerte : " . $lastAlert->reason . " (Mission #" . $lastAlert->mission_id . ")\n";
}