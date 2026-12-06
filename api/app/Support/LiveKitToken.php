<?php

namespace App\Support;

/**
 * Jeton d'appel LiveKit (J7) — JWT HS256 minimal, sans dépendance.
 *
 * Le jeton autorise UNIQUEMENT le room `mission_{id}` : la room n'est jamais
 * dérivable côté client (pas de room publique ni de room devinable devinée
 * d'un autre id — chaque token est signé pour une mission précise).
 */
final class LiveKitToken
{
    public static function make(string $room, string $identity, int $ttlSeconds = 3600): string
    {
        $key = (string) config('services.livekit.api_key');
        $secret = (string) config('services.livekit.api_secret');

        $now = time();
        $header = ['alg' => 'HS256', 'typ' => 'JWT'];
        $payload = [
            'iss' => $key,
            'sub' => $identity,
            'nbf' => $now,
            'exp' => $now + $ttlSeconds,
            'video' => [
                'roomJoin' => true,
                'room' => $room,
            ],
        ];

        $b64 = fn (array $data): string => rtrim(strtr(base64_encode((string) json_encode($data)), '+/', '-_'), '=');

        $signingInput = $b64($header).'.'.$b64($payload);
        $signature = rtrim(strtr(base64_encode(hash_hmac('sha256', $signingInput, $secret, true)), '+/', '-_'), '=');

        return $signingInput.'.'.$signature;
    }
}
