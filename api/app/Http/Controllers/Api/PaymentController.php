<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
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
     * POST /api/v1/payments — initie le séquestre (J6).
     * Réservé au client de la mission ; le montant doit égaler le prix figé
     * de l'offre acceptée. initiated → awaiting_funds (approvisionné par le
     * webhook PSP, jamais par le client directement).
     */
    public function store(Request $request): JsonResponse
    {
        $user = $request->user();

        $data = $request->validate([
            'mission_id' => ['required', 'integer', 'exists:missions,id'],
            'amount_xof' => ['required', 'integer', 'min:0'],
        ]);

        $mission = Mission::with('offer', 'request')->findOrFail($data['mission_id']);
        abort_unless($mission->request->client_id === $user->id, 403, 'Seul le client peut payer la mission.');
        abort_unless((int) $data['amount_xof'] === (int) $mission->offer->price_xof, 422, 'Le montant doit correspondre au prix de l\'offre acceptée.');

        $payment = Payment::firstOrCreate(
            ['mission_id' => $mission->id],
            ['amount_xof' => $mission->offer->price_xof, 'status' => 'initiated'],
        );

        abort_unless($payment->status === 'initiated', 409, 'Le paiement est déjà initié.');

        DB::transaction(function () use ($payment, $mission) {
            $payment->update(['status' => 'awaiting_funds']);
            PaymentEvent::create([
                'payment_id' => $payment->id,
                'type' => 'payment_initiated',
                'payload' => ['mission_id' => $mission->id, 'amount_xof' => $payment->amount_xof],
            ]);
        });

        return response()->json($payment->fresh(), 201);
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
