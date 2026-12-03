<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\PspWebhookService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WebhookController extends Controller
{
    /**
     * POST /api/v1/webhooks/psp — webhook du PSP simulé.
     * Auth : signature HMAC-SHA256 dans X-Signature + X-Timestamp.
     * Idempotent : un event_id déjà traité est acquitté sans effet.
     */
    public function psp(Request $request, PspWebhookService $psp): JsonResponse
    {
        $signature = (string) $request->header('X-Signature', '');
        $timestamp = (int) $request->header('X-Timestamp', '0');
        $rawBody = $request->getContent();

        abort_unless($psp->verifySignature($rawBody, $signature, $timestamp), 401, 'Signature invalide.');

        $payload = json_decode($rawBody, true);
        abort_unless(is_array($payload), 422, 'Payload JSON invalide.');

        // 202 dans tous les cas : le PSP ne doit pas rejouer indéfiniment.
        $psp->handle($payload);

        return response()->json(['received' => true], 202);
    }
}
