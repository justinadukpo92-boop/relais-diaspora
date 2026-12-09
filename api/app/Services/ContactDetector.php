<?php

namespace App\Services;

class ContactDetector
{
    // Dictionnaire de mots-clés suspects
    protected array $keywords = [
        'whatsapp', 'whats app', 'telegram', 'signal', 'facebook', 'fb', 
        'instagram', 'insta', 'snapchat','snap', 'tiktok', 'linkedin'
    ];

    /**
     * Analyse un texte et retourne un tableau avec le texte filtré et les alertes.
     */
    public function analyze(string $text): array
    {
        $originalText = $text;
        $alerts = [];

        // 1. Détection des numéros de téléphone (ex: 90 12 34 56, +228 90..., etc.)
        // On normalise le texte pour enlever les espaces et les points entre les chiffres
        $normalizedForPhone = preg_replace('/[\s\.\-]/', '', $text);
        
        // Regex pour un numéro à 8 chiffres ou plus (avec ou sans indicatif +228)
        if (preg_match('/(?:\+?228)?[0-9]{8,}/', $normalizedForPhone)) {
            $alerts[] = ['type' => 'phone', 'reason' => 'Numéro de téléphone détecté'];
            // On masque les numéros dans le texte original (remplace par [MASQUÉ])
            $text = preg_replace('/(?:\+?228[\s\.\-]*)?(?:[0-9][\s\.\-]*){8,}/', '[NUMÉRO MASQUÉ]', $text);
        }

        // 2. Détection des emails (ex: nom arobase gmail point com)
        if (preg_match('/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/', $text) || 
            preg_match('/[a-zA-Z0-9]+\s*(?:arobase|at)\s*[a-zA-Z0-9]+\s*(?:point|dot)\s*[a-zA-Z]{2,}/i', $text)) {
            $alerts[] = ['type' => 'email', 'reason' => 'Adresse email détectée'];
            $text = preg_replace('/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/', '[EMAIL MASQUÉ]', $text);
        }

        // 3. Détection des réseaux sociaux et mots-clés
        foreach ($this->keywords as $keyword) {
            if (stripos($text, $keyword) !== false) {
                $alerts[] = ['type' => 'social', 'reason' => "Mention de réseau social : $keyword"];
                // On masque le mot-clé
                $text = preg_replace('/' . preg_quote($keyword, '/') . '/i', '[RÉSEAU MASQUÉ]', $text);
            }
        }

        // 4. Détection des tentatives de contournement
        if (stripos($text, 'hors de l\'appli') !== false || stripos($text, 'en dehors') !== false) {
            $alerts[] = ['type' => 'bypass', 'reason' => 'Tentative de contournement détectée'];
        }

        return [
            'original_hash' => hash('sha256', $originalText),
            'filtered_text' => $text,
            'alerts' => $alerts,
            'is_blocked' => count($alerts) > 0,
        ];
    }
}