<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\PaymentEvent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class WebhookController extends Controller
{
    public function handle(Request $request)
    {
        // 1. Récupérer la signature et le payload
        $signature = $request->header('X-Signature');
        $payload = $request->all();

        if (!$signature) {
            return response()->json(['error' => 'Signature manquante'], 401);
        }

        // 2. Vérifier la signature HMAC (simulée)
        // En prod, on utiliserait le secret du PSP
        $secret = config('app.psp_webhook_secret', 'secret-par-defaut');
        $computedSignature = hash_hmac('sha256', json_encode($payload), $secret);

        if (!hash_equals($computedSignature, $signature)) {
            return response()->json(['error' => 'Signature invalide'], 401);
        }

        // 3. Traiter l'événement (idempotence)
        $paymentId = $payload['payment_id'] ?? null;
        $eventType = $payload['event'] ?? 'unknown';

        if (!$paymentId) {
            return response()->json(['error' => 'Payment ID manquant'], 422);
        }

        $payment = Payment::find($paymentId);
        if (!$payment) {
            return response()->json(['error' => 'Paiement introuvable'], 404);
        }

        // Si le paiement est déjà dans un état avancé, on ignore (idempotence)
        if (in_array($payment->status, ['escrowed', 'payout_sent', 'closed'])) {
            return response()->json(['message' => 'Déjà traité'], 200);
        }

        // 4. Mettre à jour le statut selon l'événement
        if ($eventType === 'payment.succeeded') {
            $payment->update(['status' => 'escrowed']);
            PaymentEvent::create([
                'payment_id' => $payment->id,
                'type' => 'webhook_escrow',
                'payload' => $payload,
            ]);
        } elseif ($eventType === 'payment.failed') {
            // On laisse en attente ou on annule
            $payment->update(['status' => 'initiated']); 
        }

        return response()->json(['message' => 'Webhook traité'], 202);
    }
}