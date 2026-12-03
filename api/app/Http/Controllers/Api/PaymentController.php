<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Dispute;
use App\Models\Mission;
use App\Models\Payment;
use App\Models\PaymentEvent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class PaymentController extends Controller
{
    /**
     * POST /api/v1/payments — initier le séquestre (client de la mission).
     * Le montant est revérifié côté serveur = prix de l'offre acceptée.
     */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'mission_id' => ['required', 'integer', 'exists:missions,id'],
            'amount_xof' => ['required', 'integer', 'min:0'],
        ]);

        $mission = Mission::with(['request', 'offer', 'payment'])->findOrFail($data['mission_id']);
        $user = $request->user();

        abort_unless($mission->request->client_id === $user->id, 403);
        abort_unless($mission->status === 'assigned', 409, 'Le séquestre ne peut être initié qu\'à l\'attribution.');

        // Le montant doit correspondre exactement au prix de l'offre acceptée.
        abort_unless($data['amount_xof'] === $mission->offer->price_xof, 422, 'Le montant ne correspond pas au prix de l\'offre acceptée.');

        $payment = $mission->payment;
        abort_unless($payment, 409, 'Aucun paiement associé à cette mission.');
        abort_unless($payment->status === 'initiated', 409, 'Paiement déjà initié.');

        DB::transaction(function () use ($payment, $mission) {
            $payment->update(['status' => 'awaiting_funds']);
            PaymentEvent::create([
                'payment_id' => $payment->id,
                'type' => 'psp_initiated',
                'payload' => ['mission_id' => $mission->id, 'amount_xof' => $payment->amount_xof],
            ]);
        });

        return response()->json($payment->fresh(), 201);
    }

    /**
     * POST /api/v1/payments/{payment}/dispute — ouvrir un litige (participant).
     */
    public function dispute(Request $request, Payment $payment): JsonResponse
    {
        $mission = $payment->mission;
        $user = $request->user();

        $isParticipant = $mission->request->client_id === $user->id
            || $mission->offer->intervenant_id === $user->id;
        abort_unless($isParticipant, 403);
        abort_if($payment->dispute()->exists(), 409, 'Un litige existe déjà pour ce paiement.');
        abort_unless(in_array($payment->status, ['escrowed', 'awaiting_confirmation', 'payout_sent'], true), 409);

        $data = $request->validate(['reason' => ['required', 'string']]);

        DB::transaction(function () use ($payment, $user, $data) {
            $payment->update(['status' => 'disputed']);
            Dispute::create([
                'payment_id' => $payment->id,
                'opened_by' => $user->id,
                'reason' => $data['reason'],
            ]);
            PaymentEvent::create([
                'payment_id' => $payment->id,
                'type' => 'dispute_opened',
                'payload' => ['opened_by' => $user->id],
            ]);
        });

        return response()->json($payment->fresh()->load('dispute'), 201);
    }

    /**
     * POST /api/v1/payments/{payment}/confirm
     * - Client : saisit le code de remise → mission confirmed, paiement payout_sent.
     * - Intervenant : confirme la réception des fonds → paiement closed.
     */
    public function confirm(Request $request, Payment $payment): JsonResponse
    {
        $mission = $payment->mission;
        $user = $request->user();

        $isClient = $mission->request->client_id === $user->id;
        $isIntervenant = $mission->offer->intervenant_id === $user->id;
        abort_unless($isClient || $isIntervenant, 403);

        $data = $request->validate([
            'code' => ['nullable', 'string', 'regex:/^[0-9]{6}$/'],
        ]);

        if ($isClient) {
            return $this->confirmDelivery($payment, $mission, $data['code'] ?? null);
        }

        return $this->confirmReceipt($payment);
    }

    /** Le client valide la remise avec le code à 6 chiffres. */
    private function confirmDelivery(Payment $payment, Mission $mission, ?string $code): JsonResponse
    {
        abort_unless($mission->status === 'delivered', 409, 'La mission n\'est pas encore livrée.');
        abort_unless($payment->status === 'escrowed', 409, 'Le séquestre n\'est pas approvisionné.');
        abort_if($code === null, 422, 'Le code de remise est requis.');

        $deliveryCode = $mission->deliveryCode;
        abort_unless($deliveryCode && Hash::check($code, $deliveryCode->code_hash), 422, 'Code de remise invalide.');

        DB::transaction(function () use ($payment, $mission, $deliveryCode) {
            $mission->update(['status' => 'confirmed']);
            $payment->update(['status' => 'payout_sent']);
            $deliveryCode->update(['used_at' => now()]);

            PaymentEvent::create([
                'payment_id' => $payment->id,
                'type' => 'delivery_confirmed',
                'payload' => ['mission_id' => $mission->id],
            ]);
        });

        return response()->json($payment->fresh());
    }

    /** L'intervenant confirme la réception des fonds → clôture. */
    private function confirmReceipt(Payment $payment): JsonResponse
    {
        abort_unless($payment->status === 'awaiting_confirmation', 409, 'Le versement n\'est pas en attente de confirmation.');

        DB::transaction(function () use ($payment) {
            $payment->update(['status' => 'closed']);

            PaymentEvent::create([
                'payment_id' => $payment->id,
                'type' => 'receipt_confirmed',
                'payload' => ['mission_id' => $payment->mission_id],
            ]);
        });

        return response()->json($payment->fresh());
    }
}
