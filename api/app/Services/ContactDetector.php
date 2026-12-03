<?php

namespace App\Services;

/**
 * Détection de contacts personnels dans les messages (règle d'or CDC :
 * aucun échange de téléphone, email, réseau social ou lien externe).
 * Retourne la raison du blocage ou null si le contenu est propre.
 */
class ContactDetector
{
    private const PATTERNS = [
        'phone' => '/(\+?\d[\d .\-()]{7,}\d)/',
        'email' => '/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/',
        'url' => '/\b(https?:\/\/|www\.)\S+/i',
        'reseau_social' => '/\b(whatsapp|telegram|tiktok|instagram|facebook|snapchat|imo|imo\.im)\b/i',
        'handle' => '/@[A-Za-z0-9_.]{3,}/',
    ];

    public function detect(string $content): ?string
    {
        foreach (self::PATTERNS as $reason => $pattern) {
            if (preg_match($pattern, $content)) {
                return $reason;
            }
        }

        return null;
    }

    /** Extrait tronqué pour la preuve (jamais le message complet). */
    public function snippet(string $content, int $max = 80): string
    {
        return mb_substr($content, 0, $max);
    }
}
