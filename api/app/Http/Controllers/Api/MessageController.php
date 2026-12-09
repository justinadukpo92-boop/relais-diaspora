<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Message;
use App\Models\Mission;
use App\Services\ContactDetector;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class MessageController extends Controller
{
    protected ContactDetector $detector;

    // Injection de dépendance du détecteur
    public function __construct(ContactDetector $detector)
    {
        $this->detector = $detector;
    }

    public function index(Mission $mission)
    {
        $user = Auth::user();
        if ($user->id !== $mission->request->client_id && $user->id !== $mission->offer->intervenant_id) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        $messages = $mission->messages()->with('sender:id,name')->orderBy('created_at', 'asc')->get();
        
        return response()->json($messages);
    }

    public function store(Request $request, Mission $mission)
    {
        $user = Auth::user();
        if ($user->id !== $mission->request->client_id && $user->id !== $mission->offer->intervenant_id) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        $validated = $request->validate([
            'content' => 'required|string|max:2000',
        ]);

        // 1. Analyse du message
        $analysis = $this->detector->analyze($validated['content']);

               // 2. Si des contacts sont détectés, on bloque le message
        if ($analysis['is_blocked']) {
            // Créer une alerte pour le responsable
            \App\Models\DetectionAlert::create([
                'user_id' => $user->id,
                'mission_id' => $mission->id,
                'reason' => $analysis['alerts'][0]['type'], // On prend le premier type d'alerte
                'snippet' => substr($validated['content'], 0, 255), // On garde un extrait
                'status' => 'open',
            ]);

            return response()->json([
                'message' => 'Message bloqué : les coordonnées personnelles ne sont pas autorisées.',
                'alerts' => $analysis['alerts']
            ], 422);
        }

        // 3. Si le message est propre, on l'enregistre
        $message = Message::create([
            'mission_id' => $mission->id,
            'sender_id' => $user->id,
            'content' => $analysis['filtered_text'],
            'original_hash' => $analysis['original_hash'],
        ]);

        return response()->json($message->load('sender:id,name'), 201);
    }
}