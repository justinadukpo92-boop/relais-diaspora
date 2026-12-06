<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Mission;
use App\Models\MissionStep;
use App\Models\Payment;
use App\Models\PaymentEvent;
use App\Models\Review;
use App\Models\User;
use App\Support\LiveKitToken;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class MissionController extends Controller
{
    /** Transitions autorisées côté intervenant (mission-state.puml). */
    private const STEP_TRANSITIONS = [
        'assigned' => 'in_progress',
        'in_progress' => 'proof_deposited',
        'proof_deposited' => 'in_route',
        'in_route' => 'delivered',
    ];

    /**
     * GET /api/v1/missions — missions du user (filtre ?role=client|intervenant, ?status=).
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $role = $request->query('role', in_array($user->role, ['client', 'intervenant'], true) ? $user->role : null);

        $query = Mission::query()
            ->with(['request:id,client_id,title,type', 'offer.intervenant:id,name'])
            ->latest();

        if ($role === 'client' || ($role === null && $user->role === 'client')) {
            $query->whereHas('request', fn ($q) => $q->where('client_id', $user->id));
        } elseif ($role === 'intervenant' || ($role === null && $user->role === 'intervenant')) {
            $query->whereHas('offer', fn ($q) => $q->where('intervenant_id', $user->id));
        } else {
            // admin/responsable ou rôle inconnu : toutes les missions
        }

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        return response()->json($query->get());
    }

    /**
     * GET /api/v1/missions/{mission} — détail complet (participants uniquement).
     */
    public function show(Request $request, Mission $mission): JsonResponse
    {
        $user = $request->user();
        $this->authorizeParticipant($mission, $user);

        $mission->load([
            'request',
            'offer.intervenant:id,name',
            'steps' => fn ($q) => $q->latest('recorded_at'),
            'payment',
            'deliveryCode',
        ]);

        $counterparty = $this->counterparty($mission, $user);

        return response()->json([
            'id' => $mission->id,
            'request_id' => $mission->request_id,
            'offer_id' => $mission->offer_id,
            'status' => $mission->status,
            'created_at' => $mission->created_at,
            'request' => $mission->request,
            'offer' => $mission->offer,
            'steps' => $mission->steps,
            'payment' => $mission->payment,
            'reviews' => Review::where('mission_id', $mission->id)->get(),
            'counterparty' => $counterparty ? [
                'name' => $counterparty->name,
                'rating_avg' => $this->ratingAvg($counterparty),
                'missions_completed' => $this->missionsCompleted($counterparty),
            ] : null,
        ]);
    }

    /**
     * POST /api/v1/missions/{mission}/cancel — annulation (assignée uniquement,
     * « annulation mutuelle » ; au-delà → litige responsable, 409).
     */
    public function cancel(Request $request, Mission $mission): JsonResponse
    {
        $this->authorizeParticipant($mission, $request->user());
        abort_unless($mission->status === 'assigned', 409, 'Cette mission ne peut plus être annulée ainsi — ouvrez un litige.');

        DB::transaction(function () use ($mission) {
            $mission->update(['status' => 'cancelled']);
            $mission->request->update(['status' => 'cancelled']);

            if ($payment = $mission->payment) {
                $payment->update(['status' => 'refunded']);
                PaymentEvent::create([
                    'payment_id' => $payment->id,
                    'type' => 'mission_cancelled',
                    'payload' => ['mission_id' => $mission->id],
                ]);
            }
        });

        return response()->json($mission->fresh());
    }

    /**
     * POST /api/v1/missions/{mission}/steps — transition d'état par l'intervenant.
     */
    public function storeStep(Request $request, Mission $mission): JsonResponse
    {
        $user = $request->user();
        abort_unless($mission->offer->intervenant_id === $user->id, 403, 'Réservé à l\'intervenant de la mission.');

        $data = $request->validate([
            'status' => ['required', Rule::in(array_values(self::STEP_TRANSITIONS))],
            'note' => ['nullable', 'string'],
            'photo' => ['nullable', 'string'],
        ]);

        $expected = self::STEP_TRANSITIONS[$mission->status] ?? null;
        abort_unless($data['status'] === $expected, 409, 'Transition non autorisée.');

        // La preuve déposée exige une photo ou une note.
        if ($data['status'] === 'proof_deposited' && empty($data['note']) && empty($data['photo'])) {
            abort(422, 'La preuve déposée requiert une photo ou une note.');
        }

        $step = MissionStep::create([
            'mission_id' => $mission->id,
            'status' => $data['status'],
            'note' => $data['note'] ?? null,
            'photo_path' => $data['photo'] ?? null,
        ]);

        $mission->update(['status' => $data['status']]);

        return response()->json($step, 201);
    }

    /**
     * POST /api/v1/missions/{mission}/call-token — jeton LiveKit (J7).
     * Participants uniquement ; room isolée `mission_{id}`, TTL 1 h.
     */
    public function callToken(Request $request, Mission $mission): JsonResponse
    {
        $user = $request->user();
        $this->authorizeParticipant($mission, $user);

        abort_if($user->status === 'restricted', 403, 'Compte restreint : appels désactivés.');

        $ttl = 3600;
        $token = LiveKitToken::make('mission_'.$mission->id, 'user_'.$user->id, $ttl);

        return response()->json([
            'token' => $token,
            'url' => config('services.livekit.url'),
            'expires_at' => now()->addSeconds($ttl)->toIso8601String(),
        ]);
    }

    /**
     * GET /api/v1/missions/{mission}/delivery-code — l'intervenant récupère le code
     * à afficher au client (marque revealed_at une seule fois).
     */
    public function deliveryCode(Request $request, Mission $mission): JsonResponse
    {
        abort_unless($mission->offer->intervenant_id === $request->user()->id, 403);

        $deliveryCode = $mission->deliveryCode;
        abort_unless($deliveryCode?->code_enc, 404, 'Code non encore généré.');

        if (! $deliveryCode->revealed_at) {
            $deliveryCode->update(['revealed_at' => now()]);
        }

        return response()->json(['code' => $deliveryCode->code_enc]);
    }

    private function authorizeParticipant(Mission $mission, User $user): void
    {
        $isParticipant = $mission->request->client_id === $user->id
            || $mission->offer->intervenant_id === $user->id;

        abort_unless($isParticipant || in_array($user->role, ['responsable', 'admin'], true), 403);
    }

    private function counterparty(Mission $mission, User $user): ?User
    {
        if ($mission->request->client_id === $user->id) {
            return $mission->offer->intervenant;
        }
        if ($mission->offer->intervenant_id === $user->id) {
            return $mission->request->client;
        }

        return null;
    }

    /** Note moyenne reçue par l'utilisateur (avis des autres sur leurs missions). */
    private function ratingAvg(User $user): ?float
    {
        $missionIds = Mission::query()
            ->where(function ($q) use ($user) {
                $q->whereHas('request', fn ($r) => $r->where('client_id', $user->id))
                    ->orWhereHas('offer', fn ($o) => $o->where('intervenant_id', $user->id));
            })
            ->pluck('id');

        return Review::whereIn('mission_id', $missionIds)
            ->where('author_id', '!=', $user->id)
            ->avg('rating');
    }

    private function missionsCompleted(User $user): int
    {
        return Mission::query()
            ->where('status', 'confirmed')
            ->where(function ($q) use ($user) {
                $q->whereHas('request', fn ($r) => $r->where('client_id', $user->id))
                    ->orWhereHas('offer', fn ($o) => $o->where('intervenant_id', $user->id));
            })
            ->count();
    }
}
