<?php

namespace App\Services;

use App\Models\Payment;
use App\Models\PaymentEvent;
use Illuminate\Support\Facades\DB;

class PspWebhookService
{
    /**
     * Vérifie la signature HMAC et la fraîcheur du timestamp.
     */
    public function verifySignature(string $rawBody, string $signature, int $timestamp): bool
    {
        $secret = (string) config('services.psp.webhook_secret');
        $tolerance = (int) config('services.psp.tolerance_seconds');

        if (abs(time() - $timestamp) > $tolerance) {
            return false;
        }

        $expected = hash_hmac('sha256', $timestamp.'.'.$rawBody, $secret);

        return hash_equals($expected, $signature);
    }

    /**
     * Applique un événement PSP de façon idempotente.
     * Retourne true si l'événement a été traité, false s'il était un doublon.
     */
    public function handle(array $payload): bool
    {
        $payment = Payment::find($payload['payment_id'] ?? 0);
        if (! $payment) {
            return false;
        }

        $eventId = $payload['event_id'] ?? null;

        // Idempotence : un event_id déjà journalisé n'est pas retraité.
        if ($eventId && PaymentEvent::where('payment_id', $payment->id)
            ->where('type', 'webhook_received')
            ->where('payload->event_id', $eventId)
            ->exists()) {
            return false;
        }

        return DB::transaction(function () use ($payment, $payload, $eventId) {
            PaymentEvent::create([
                'payment_id' => $payment->id,
                'type' => 'webhook_received',
                'payload' => $payload,
            ]);

            $outcome = $payload['status'] ?? null;

            if ($outcome === 'success' && $payment->status === 'awaiting_funds') {
                $payment->update(['status' => 'escrowed']);
                $this->log($payment, 'escrowed', $payload);
            } elseif ($outcome === 'failure' && in_array($payment->status, ['awaiting_funds', 'initiated'], true)) {
                // Échec PSP : retour à initiated, le client peut rejouer.
                $payment->update(['status' => 'initiated']);
                $this->log($payment, 'payment_failed', $payload);
            }
            // Tout autre cas : accusé sans transition (idempotent).

            return true;
        });
    }

    private function log(Payment $payment, string $type, array $payload): void
    {
        PaymentEvent::create([
            'payment_id' => $payment->id,
            'type' => $type,
            'payload' => ['event_id' => $payload['event_id'] ?? null],
        ]);
    }
}
