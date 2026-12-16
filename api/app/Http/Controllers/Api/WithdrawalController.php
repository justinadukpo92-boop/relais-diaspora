<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Mission;
use App\Models\Payment;
use App\Models\Review;
use App\Models\Withdrawal;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class WithdrawalController extends Controller
{
    /**
     * GET /api/v1/profits/summary — résumé des gains de l'utilisateur connecté.
     */
    public function summary(Request $request): JsonResponse
    {
        $user = $request->user();

        // Calculer les gains totaux des missions confirmées pour l'intervenant
        $totalEarnings = Payment::query()
            ->whereHas('mission', function ($query) use ($user) {
                $query->whereHas('offer', fn ($q) => $q->where('intervenant_id', $user->id));
            })
            ->where('status', 'closed')
            ->sum('amount_xof');

        // Nombre de missions confirmées
        $completedMissions = Mission::query()
            ->whereHas('offer', fn ($q) => $q->where('intervenant_id', $user->id))
            ->where('status', 'confirmed')
            ->count();

        // Paiements en attente (non clos)
        $pendingPayments = Payment::query()
            ->whereHas('mission', function ($query) use ($user) {
                $query->whereHas('offer', fn ($q) => $q->where('intervenant_id', $user->id));
            })
            ->where('status', '!=', 'closed')
            ->where('status', '!=', 'refunded')
            ->count();

        // Note moyenne de l'utilisateur (calculée depuis les reviews reçues)
        $avgRating = Review::query()
            ->whereHas('mission', function ($query) use ($user) {
                $query->whereHas('offer', fn ($q) => $q->where('intervenant_id', $user->id));
            })
            ->avg('rating') ?? 0;

        return response()->json([
            'totalEarnings' => $totalEarnings,
            'completedMissions' => $completedMissions,
            'pendingPayments' => $pendingPayments,
            'avgRating' => $avgRating,
        ]);
    }

    /**
     * GET /api/v1/profits — liste des paiements de l'utilisateur connecté.
     */
    public function profits(Request $request): JsonResponse
    {
        $user = $request->user();

        $payments = Payment::query()
            ->whereHas('mission', function ($query) use ($user) {
                $query->whereHas('offer', fn ($q) => $q->where('intervenant_id', $user->id));
            })
            ->with(['mission.offer', 'mission.request'])
            ->latest()
            ->get()
            ->map(function ($payment) {
                return [
                    'id' => $payment->id,
                    'missionId' => $payment->mission_id,
                    'amount' => $payment->amount_xof,
                    'status' => $payment->status === 'closed' ? 'paid' : 'pending',
                    'date' => $payment->created_at->format('Y-m-d'),
                    'missionTitle' => $payment->mission->request->title ?? 'Mission',
                ];
            });

        return response()->json($payments);
    }

    /**
     * POST /api/v1/withdrawals — créer une demande de retrait.
     */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'amount_xof' => ['required', 'integer', 'min:1000'],
            'payment_method' => ['required', 'in:mobile_money,bank_transfer'],
            'payment_details' => ['required', 'array'],
            'payment_details.phone' => ['required_if:payment_method,mobile_money', 'string'],
            'payment_details.bank_name' => ['required_if:payment_method,bank_transfer', 'string'],
            'payment_details.account_number' => ['required_if:payment_method,bank_transfer', 'string'],
            'notes' => ['nullable', 'string'],
        ]);

        $user = $request->user();

        // Vérifier que l'utilisateur a suffisamment de gains disponibles
        $availableBalance = Payment::query()
            ->whereHas('mission', function ($query) use ($user) {
                $query->whereHas('offer', fn ($q) => $q->where('intervenant_id', $user->id));
            })
            ->where('status', 'closed')
            ->sum('amount_xof')
            - Withdrawal::query()
                ->where('user_id', $user->id)
                ->whereIn('status', ['pending', 'processing'])
                ->sum('amount_xof');

        abort_if($data['amount_xof'] > $availableBalance, 422, 'Solde insuffisant pour ce retrait.');

        $withdrawal = Withdrawal::create([
            'user_id' => $user->id,
            'amount_xof' => $data['amount_xof'],
            'status' => 'pending',
            'payment_method' => $data['payment_method'],
            'payment_details' => $data['payment_details'],
            'notes' => $data['notes'] ?? null,
        ]);

        return response()->json($withdrawal, 201);
    }

    /**
     * GET /api/v1/withdrawals — liste des retraits de l'utilisateur connecté.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $withdrawals = Withdrawal::query()
            ->where('user_id', $user->id)
            ->latest()
            ->get();

        return response()->json($withdrawals);
    }
}
