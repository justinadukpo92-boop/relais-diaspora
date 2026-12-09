<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Mission;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CallController extends Controller
{
    public function getToken(Mission $mission)
    {
        $user = Auth::user();

        // 1. Vérifier que l'utilisateur fait partie de la mission
        if ($user->id !== $mission->request->client_id && $user->id !== $mission->offer->intervenant_id) {
            return response()->json(['message' => 'Non autorisé à rejoindre cet appel'], 403);
        }

        // 2. Générer un identifiant de salle (room) unique pour la mission
        $roomName = 'mission-' . $mission->id;

        // 3. Générer un jeton simulé (en prod, on utiliserait le SDK LiveKit)
        // On crée un jeton qui expire dans 10 minutes (courte durée)
        $expiresAt = now()->addMinutes(10);
        $tokenPayload = [
            'room' => $roomName,
            'user_id' => $user->id,
            'exp' => $expiresAt->timestamp,
        ];
        
        // On simule une signature (en prod, c'est le SDK LiveKit qui le fait)
        $token = base64_encode(json_encode($tokenPayload)) . '.' . hash_hmac('sha256', json_encode($tokenPayload), config('app.key'));

        return response()->json([
            'token' => $token,
            'url' => 'wss://livekit.local/room/' . $roomName, // URL simulée
            'expires_at' => $expiresAt->toIso8601String(),
            'room' => $roomName,
            'identity' => 'user-' . $user->id, // Pseudonyme (pas de nom réel)
        ]);
    }
}