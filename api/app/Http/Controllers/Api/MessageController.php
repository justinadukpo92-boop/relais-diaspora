<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DetectionAlert;
use App\Models\Message;
use App\Models\Mission;
use App\Models\User;
use App\Support\ContactDetector;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class MessageController extends Controller
{
    /**
     * GET /api/v1/missions/{mission}/messages — fil de discussion (participants).
     */
    public function index(Request $request, Mission $mission): JsonResponse
    {
        $this->authorizeParticipant($mission, $request->user());

        $messages = $mission->messages()
            ->with('sender:id,name')
            ->oldest('created_at')
            ->get()
            ->map(fn (Message $m) => $this->serialize($m));

        return response()->json($messages);
    }

    /**
     * POST /api/v1/missions/{mission}/messages — envoi avec analyse anti-contact.
     * Message propre → enregistré. Contact détecté → 422, jamais stocké,
     * detection_alert créée (preuve = hash SHA-256 du message original).
     */
    public function store(Request $request, Mission $mission, ContactDetector $detector): JsonResponse
    {
        $user = $request->user();
        $this->authorizeParticipant($mission, $user);
        abort_if($user->status === 'restricted', 403, 'Compte restreint : chat désactivé.');

        $data = $request->validate([
            'content' => ['required', 'string', 'max:2000'],
        ]);

        $content = trim($data['content']);
        $reason = $detector->detect($content);

        if ($reason !== null) {
            $alert = DetectionAlert::create([
                'user_id' => $user->id,
                'mission_id' => $mission->id,
                'reason' => $reason,
                'snippet' => Str::limit($content, 80, ''),
                'status' => 'open',
            ]);

            return response()->json([
                'message' => 'Message bloqué : coordonnées personnelles détectées.',
                'reason' => $reason,
                'alert_id' => $alert->id,
            ], 422);
        }

        $message = DB::transaction(fn () => Message::create([
            'mission_id' => $mission->id,
            'sender_id' => $user->id,
            'content' => $content,
            'original_hash' => hash('sha256', $content),
        ]));

        $message->load('sender:id,name');

        return response()->json($this->serialize($message), 201);
    }

    private function serialize(Message $m): array
    {
        return [
            'id' => $m->id,
            'mission_id' => $m->mission_id,
            'content' => $m->content,
            'sender' => $m->sender ? ['id' => $m->sender->id, 'name' => $m->sender->name] : null,
            'created_at' => $m->created_at,
        ];
    }

    private function authorizeParticipant(Mission $mission, User $user): void
    {
        $isParticipant = $mission->request->client_id === $user->id
            || $mission->offer->intervenant_id === $user->id;

        abort_unless($isParticipant || in_array($user->role, ['responsable', 'admin'], true), 403);
    }
}
