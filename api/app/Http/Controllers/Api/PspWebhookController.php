<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\PaymentEvent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * POST /api/v1/webhooks/psp — webhook du PSP simulé (J6).
 *
 * Endpoint PUBLIC (pas de Sanctum) : la sécurité repose sur
 *   - X-Signature : HMAC-SHA256(secret, timestamp + "." + body brut)
 *   - X-Timestamp : anti-rejeu (tolérance 300 s)
 *   - idempotence : event_id du PSP dédupliqué via payment_events
 *
 * Journal immuable : chaque webhook valide est consigné dans payment_events.
 */
class PspWebhookController extends Controller
{
    private const TIMESTAMP_TOLERANCE = 300; // secondes

    /** Transitions autorisées par type d'événement PSP. */
    private const TRANSITIONS = [
        'funds_received' => ['from' => 'awaiting_funds', 'to' => 'escrowed'],
        'funds_failed' => ['from' => 'awaiting_funds', 'to' => 'initiated'],
        'payout_sent' => ['from' => 'payout_sent', 'to' => 'awaiting_confirmation'],
    ];

    public function handle(Request $request): JsonResponse
    {
        $secret = (string) config('services.psp.webhook_secret');
        $timestamp = $request->header('X-Timestamp');
        $signature = (string) $request->header('X-Signature');

        abort_if($timestamp === null || $signature === '', 401, 'Signature manquante.');
        abort_if(abs(time() - (int) $timestamp) > self::TIMESTAMP_TOLERANCE, 401, 'Timestamp expiré.');

        $expected = hash_hmac('sha256', $timestamp.'.'.$request->getContent(), $secret);
        abort_unless(hash_equals($expected, $signature), 401, 'Signature invalide.');

        $data = $request->validate([
            'event_id' => ['required', 'string', 'max:128'],
            'payment_id' => ['required', 'integer', 'exists:payments,id'],
            'event' => ['required', 'string', 'max:64'],
        ]);

        // Idempotence : un event_id déjà traité ne produit aucun effet de bord.
        $alreadyProcessed = PaymentEvent::where('type', 'webhook_received')
            ->where('payload->event_id', $data['event_id'])
            ->exists();

        if ($alreadyProcessed) {
            return response()->json(['status' => 'duplicate'], 200);
        }

        $payment = Payment::findOrFail($data['payment_id']);
        $transition = self::TRANSITIONS[$data['event']] ?? null;

        DB::transaction(function () use ($payment, $data, $transition) {
            PaymentEvent::create([
                'payment_id' => $payment->id,
                'type' => 'webhook_received',
                'payload' => $data,
            ]);

            // Transition d'état si autorisée depuis le statut courant ;
            // sinon l'événement est journalisé sans effet (rejou PSP toléré).
            if ($transition !== null && $payment->status === $transition['from']) {
                $payment->update(['status' => $transition['to']]);
                PaymentEvent::create([
                    'payment_id' => $payment->id,
                    'type' => $data['event'],
                    'payload' => ['event_id' => $data['event_id']],
                ]);
            }
        });

        return response()->json(['status' => 'accepted', 'payment_status' => $payment->fresh()->status], 202);
    }
}
