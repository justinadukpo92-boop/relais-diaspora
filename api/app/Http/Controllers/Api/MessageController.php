<?php

namespace App\Http\Controllers\Api;

use App\Events\MessageSent;
use App\Http\Controllers\Controller;
use App\Models\DetectionAlert;
use App\Models\Message;
use App\Models\Mission;
use App\Services\ContactDetector;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    /**
     * GET /api/v1/missions/{mission}/messages — historique (participants).
     */
    public function index(Request $request, Mission $mission): JsonResponse
    {
        $this->authorizeParticipant($mission, $request->user());

        $messages = Message::where('mission_id', $mission->id)
            ->with('sender:id,name')
            ->latest('id')
            ->limit(100)
            ->get()
            ->reverse()
            ->values();

        return response()->json($messages);
    }

    /**
     * POST /api/v1/missions/{mission}/messages — envoyer un message.
     * Bloqué (422) si un contact personnel est détecté → alerte conservée.
     */
    public function store(Request $request, Mission $mission, ContactDetector $detector): JsonResponse
    {
        $user = $request->user();
        $this->authorizeParticipant($mission, $user);

        $data = $request->validate([
            'content' => ['required', 'string', 'max:2000'],
        ]);

        $original = $data['content'];
        $reason = $detector->detect($original);

        if ($reason !== null) {
            DetectionAlert::create([
                'user_id' => $user->id,
                'mission_id' => $mission->id,
                'reason' => $reason,
                'snippet' => $detector->snippet($original),
            ]);

            return response()->json([
                'message' => 'Message bloqué : échange de contacts personnels interdit.',
            ], 422);
        }

        $message = Message::create([
            'mission_id' => $mission->id,
            'sender_id' => $user->id,
            'content' => $original,
            'original_hash' => hash('sha256', $original),
        ]);

        broadcast(new MessageSent($message->load('sender:id,name')));

        return response()->json($message, 201);
    }

    private function authorizeParticipant(Mission $mission, $user): void
    {
        $isParticipant = $mission->request->client_id === $user->id
            || $mission->offer->intervenant_id === $user->id;

        abort_unless($isParticipant || in_array($user->role, ['responsable', 'admin'], true), 403);
    }
}
