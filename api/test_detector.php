<?php

require __DIR__ . '/vendor/autoload.php';

use App\Services\ContactDetector;

$detector = new ContactDetector();

$messages = [
    "Bonjour, comment allez-vous ?", // Légitime
    "Appelle-moi au 90 12 34 56",    // Numéro
    "Mon email est test@example.com", // Email
    "Retrouvons-nous sur WhatsApp",   // Réseau social
    "On continue hors de l'appli",    // Contournement
    "Le colis est arrivé",            // Légitime
    "Mon numéro est le +228 90 11 22 33", // Numéro avec indicatif
    "Je t'envoie ça par mail",        // Mot-clé
];

foreach ($messages as $msg) {
    $result = $detector->analyze($msg);
    echo "Message : " . $msg . "\n";
    echo "Statut : " . ($result['is_blocked'] ? "BLOQUÉ" : "OK") . "\n";
    if ($result['is_blocked']) {
        echo "Texte filtré : " . $result['filtered_text'] . "\n";
        foreach ($result['alerts'] as $alert) {
            echo " - Alerte : " . $alert['reason'] . "\n";
        }
    }
    echo "---\n";
}