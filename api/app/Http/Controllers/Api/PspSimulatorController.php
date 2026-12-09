<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class PspSimulatorController extends Controller
{
    // Simule le lancement du paiement chez le prestataire
    public function initiate(Payment $payment)
    {
        // Ici, on génère un faux webhook pour dire "le paiement a réussi"
        $secret = config('app.psp_webhook_secret', 'secret-par-defaut');
        $payload = [
            'payment_id' => $payment->id,
            'event' => 'payment.succeeded',
            'amount' => $payment->amount_xof,
        ];
        
        $signature = hash_hmac('sha256', json_encode($payload), $secret);

        // On envoie la requête à notre propre webhook (comme le ferait un vrai PSP)
        $response = Http::withHeaders([
            'X-Signature' => $signature,
            'Content-Type' => 'application/json',
        ])->post('http://nginx:8080/api/v1/webhooks/psp', $payload);

        return response()->json([
            'message' => 'Simulation PSP effectuée',
            'psp_response' => $response->json(),
        ]);
    }
}