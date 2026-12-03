<?php

namespace App\Services;

class LiveKitService
{
    /**
     * Génère un access token LiveKit (JWT HS256) pour rejoindre une room de mission.
     * Room = "mission_{id}" — isolée par mission, pas de contact possible.
     */
    public function token(string $identity, string $name, string $room, int $ttlSeconds = 3600): array
    {
        $key = (string) config('services.livekit.api_key');
        $secret = (string) config('services.livekit.api_secret');
        $now = time();

        $header = $this->base64Url(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
        $payload = $this->base64Url(json_encode([
            'iss' => $key,
            'sub' => $identity,
            'name' => $name,
            'nbf' => $now,
            'exp' => $now + $ttlSeconds,
            'video' => [
                'roomJoin' => true,
                'room' => $room,
                'canPublish' => true,
                'canSubscribe' => true,
            ],
        ]));

        $signature = $this->base64Url(hash_hmac('sha256', $header.'.'.$payload, $secret, true));

        return [
            'token' => $header.'.'.$payload.'.'.$signature,
            'url' => config('services.livekit.url'),
            'expires_at' => now()->addSeconds($ttlSeconds)->toIso8601String(),
        ];
    }

    private function base64Url(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }
}
