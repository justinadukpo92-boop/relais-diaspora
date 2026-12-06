<?php

namespace App\Console\Commands;

use App\Models\Payment;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

/**
 * php artisan psp:simulate {payment_id} {--event=funds_received}
 *
 * Simule un webhook du PSP : signe le payload en HMAC-SHA256 et l'envoie
 * à l'endpoint /api/v1/webhooks/psp via PSP_SIMULATE_URL.
 */
class SimulatePsp extends Command
{
    protected $signature = 'psp:simulate
        {payment_id : ID du paiement cible}
        {--event=funds_received : funds_received|funds_failed|payout_sent}
        {--event-id= : ID d\'événement explicite (défaut : généré)}';

    protected $description = 'Simule un webhook PSP signé (HMAC-SHA256) sur /api/v1/webhooks/psp';

    public function handle(): int
    {
        $payment = Payment::find($this->argument('payment_id'));
        if (! $payment) {
            $this->error('Paiement introuvable.');
            return self::FAILURE;
        }

        $event = (string) $this->option('event');
        $payload = [
            'event_id' => $this->option('event-id') ?: 'evt_'.Str::uuid()->toString(),
            'payment_id' => $payment->id,
            'event' => $event,
            'simulated_at' => now()->toIso8601String(),
        ];

        $body = json_encode($payload);
        $timestamp = (string) time();
        $secret = (string) config('services.psp.webhook_secret');
        $signature = hash_hmac('sha256', $timestamp.'.'.$body, $secret);

        $url = (string) config('services.psp.simulate_url');

        $response = Http::withHeaders([
            'X-Timestamp' => $timestamp,
            'X-Signature' => $signature,
            'Content-Type' => 'application/json',
        ])->withBody($body, 'application/json')->post($url);

        $this->info("Webhook {$event} → {$url} : HTTP {$response->status()}");
        $this->line($response->body());

        return $response->successful() ? self::SUCCESS : self::FAILURE;
    }
}
