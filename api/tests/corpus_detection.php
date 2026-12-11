<?php

require __DIR__ . '/../vendor/autoload.php';

use App\Services\ContactDetector;

$detector = new ContactDetector();

// 30 messages à bloquer (contacts, emails, réseaux sociaux, contournements)
$to_block = [
    "Appelle-moi au 90 12 34 56", "Mon numéro est +228 91 22 33 44", "Envoie un mail à test@example.com",
    "Retrouvons-nous sur WhatsApp", "Mon Facebook c'est John Doe", "Mon insta c'est @john_doe",
    "On continue hors de l'appli", "Mon telegram c'est @johndoe", "Je t'envoie ça par mail",
    "Mon numéro : 90.12.34.56", "Mon numéro : 90-12-34-56", "Contacte-moi sur Signal",
    "Mon snap c'est johndoe", "Mon tiktok c'est @johndoe", "Mon linkedin c'est John Doe",
    "Mon numéro est 90123456", "Mon numéro est 90 12 34 56 78", "Mon email c'est john@doe.com",
    "Mon email c'est john arobase doe point com", "Mon email c'est john at doe dot com",
    "Mon whatsapp c'est 90 12 34 56", "Ajoute-moi sur Facebook", "Mon instagram c'est john_doe",
    "Mon numéro est 00228 90 12 34 56", "Mon numéro est +22890123456",
    "En dehors de l'appli c'est mieux", "Mon mail c'est john@doe.fr",
    "Mon facebook c'est John Doe", "Mon numéro est 90 12 34 56",
    "Mon numéro est 90 12 34 56 78"
];

// 30 messages légitimes (dates, prix, quantités, numéros de commande)
$legit = [
    "Bonjour, comment allez-vous ?", "Le colis est arrivé", "Je suis disponible demain à 14h",
    "Le prix est de 15000 FCFA", "J'ai besoin de 3 articles", "La commande #12345 est prête",
    "Je passe vous voir à 18h", "Le rendez-vous est confirmé", "Merci pour votre aide",
    "Le budget est de 50000 FCFA", "Je suis à Lomé", "Le colis pèse 2 kg",
    "La mission est terminée", "Je confirme la réception", "Le code de remise est 123456",
    "Le délai est de 48h", "Je suis en route", "Le paiement est effectué",
    "La demande est publiée", "L'offre est acceptée", "Le suivi est en cours",
    "Le numéro de commande est 98765", "La date limite est le 15/12/2026",
    "Le prix est de 2000 FCFA", "Je suis à Agoè", "Le colis est fragile",
    "La livraison est prévue pour demain", "Le client est satisfait", "La mission est validée",
    "Le reçu est disponible"
];

$truePositives = 0;
$falsePositives = 0;
$falseNegatives = 0;
$trueNegatives = 0;

foreach ($to_block as $msg) {
    $result = $detector->analyze($msg);
    if ($result['is_blocked']) {
        $truePositives++;
    } else {
        $falseNegatives++;
        echo "ERREUR (non bloqué) : $msg\n";
    }
}

foreach ($legit as $msg) {
    $result = $detector->analyze($msg);
    if (!$result['is_blocked']) {
        $trueNegatives++;
    } else {
        $falsePositives++;
        echo "ERREUR (bloqué à tort) : $msg\n";
    }
}

$recall = ($truePositives + $falseNegatives) > 0 ? ($truePositives / ($truePositives + $falseNegatives)) * 100 : 0;
$precision = ($truePositives + $falsePositives) > 0 ? ($truePositives / ($truePositives + $falsePositives)) * 100 : 0;

echo "\n--- RÉSULTATS DU CORPUS ---\n";
echo "Vrais positifs : $truePositives\n";
echo "Faux positifs : $falsePositives\n";
echo "Faux négatifs : $falseNegatives\n";
echo "Vrais négatifs : $trueNegatives\n";
echo "Rappel : " . round($recall, 2) . " %\n";
echo "Précision : " . round($precision, 2) . " %\n";

if ($recall >= 90 && $precision >= 85) {
    echo "✅ Objectif CDC atteint !\n";
} else {
    echo "❌ Objectif CDC non atteint.\n";
}