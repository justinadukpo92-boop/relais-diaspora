<?php

namespace App\Console\Commands;

use App\Models\Payment;
use App\Services\PspWebhookService;
use Illuminate\Console\Command;

class PspSimulate extends Command
{
    protected $signature = 'psp:simulate {payment} {--fail : Simuler un échec PSP}';

    protected $description = 'Simule le webhook du PSP (succès ou échec) pour un paiement — dev/démo.';

    public function handle(PspWebhookService $psp): int
    {
        $payment = Payment::find($this->argument('payment'));
        if (! $payment) {
            $this->error('Paiement introuvable.');

            return self::FAILURE;
        }

        $payload = [
            'event_id' => 'sim-'.uniqid(),
            'payment_id' => $payment->id,
            'status' => $this->option('fail') ? 'failure' : 'success',
            'simulated' => true,
        ];

        $treated = $psp->handle($payload);
        $this->info("Webhook simulé ({$payload['status']}) — " . ($treated ? 'traité' : 'doublon ignoré'));
        $this->line("Statut paiement : {$payment->fresh()->status}");

        return self::SUCCESS;
    }
}
