<?php

namespace App\Support;

/**
 * Détecteur anti-contact (F10) — repère téléphone, email, réseau social et URL
 * dans un message de chat. Retourne la raison du premier motif trouvé, ou null.
 *
 * Le message bloqué n'est JAMAIS stocké : seul un extrait (snippet) et le hash
 * SHA-256 du message original sont conservés dans detection_alerts.
 */
final class ContactDetector
{
    private const RE_EMAIL = '/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/u';

    // International explicite : +229 01 96 00 00 00, +33 6 12 34 56 78…
    private const RE_PHONE_INTL = '/\+\d[\d\s().\-]{7,}\d/u';

    // Local avec séparateurs : 01 96 00 00 00, 06.12.34.56.78
    private const RE_PHONE_SEP = '/\b0\d(?:[\s.\-]?\d{2}){3,5}\b/u';

    // Suite de chiffres nue : 9 chiffres ou plus (montants courts non concernés)
    private const RE_PHONE_LONG = '/\b\d{9,}\b/u';

    private const RE_SOCIAL = '/\b(whats\s?app|telegram|t\.me|instagram|snapchat|facebook|fb\.com|tiktok|tik\s?tok|viber|imo|signal|wechat|wechat|discord)\b/iu';

    private const RE_URL = '/(?:https?:\/\/|www\.)\S+/iu';

    // Dates JJ/MM/AAAA ou JJ.MM.AA — exclues de la détection téléphone
    private const RE_DATE = '/\b\d{1,2}[.\/-]\d{1,2}[.\/-]\d{2,4}\b/u';

    /** @return string|null reason : email|phone|reseau_social|url */
    public function detect(string $content): ?string
    {
        if (preg_match(self::RE_EMAIL, $content)) {
            return 'email';
        }

        $withoutDates = preg_replace(self::RE_DATE, ' ', $content) ?? $content;
        if (preg_match(self::RE_PHONE_INTL, $withoutDates)
            || preg_match(self::RE_PHONE_SEP, $withoutDates)
            || preg_match(self::RE_PHONE_LONG, $withoutDates)) {
            return 'phone';
        }
        if (preg_match(self::RE_SOCIAL, $content)) {
            return 'reseau_social';
        }
        if (preg_match(self::RE_URL, $content)) {
            return 'url';
        }

        return null;
    }
}
