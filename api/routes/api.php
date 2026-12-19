<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\MissionController;
use App\Http\Controllers\Api\OfferController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\RequestController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\AlertController;
use App\Http\Controllers\Api\PspWebhookController;
use App\Http\Controllers\Api\PspSimulatorController;
use App\Http\Controllers\Api\DisputeController;
use App\Http\Controllers\Api\CallController;
use App\Http\Controllers\Api\WithdrawalController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // --- Routes publiques ---
    Route::post('/auth/register', [AuthController::class, 'register']);
    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
    Route::post('/auth/verify-otp', [AuthController::class, 'verifyOtp'])->middleware('throttle:10,1');
    Route::post('/webhooks/psp', [PspWebhookController::class, 'handle']);

    // --- Routes protégées ---
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);

        Route::get('/requests', [RequestController::class, 'index']);
        Route::post('/requests', [RequestController::class, 'store']);
        Route::get('/requests/{serviceRequest}', [RequestController::class, 'show']);
        Route::post('/requests/{serviceRequest}/offers', [OfferController::class, 'store']);
        Route::get('/requests/{serviceRequest}/offers', [OfferController::class, 'index']);

        Route::post('/offers/{offer}/accept', [OfferController::class, 'accept']);
        Route::post('/offers/{offer}/reject', [OfferController::class, 'reject']);

        Route::get('/missions', [MissionController::class, 'index']);
        Route::get('/missions/{mission}', [MissionController::class, 'show']);
        Route::post('/missions/{mission}/cancel', [MissionController::class, 'cancel']);
        Route::post('/missions/{mission}/steps', [MissionController::class, 'storeStep']);
        Route::get('/missions/{mission}/delivery-code', [MissionController::class, 'deliveryCode']);

        // Chat
        Route::get('/missions/{mission}/messages', [MessageController::class, 'index']);
        Route::post('/missions/{mission}/messages', [MessageController::class, 'store']);

        // Appel (J7)
        Route::post('/missions/{mission}/call-token', [CallController::class, 'getToken']);

        // Alertes
        Route::get('/alerts', [AlertController::class, 'index']);
        Route::post('/alerts/{alert}/handle', [AlertController::class, 'handle']);

        // Paiement
        Route::post('/payments', [PaymentController::class, 'store']);
        Route::post('/payments/{payment}/confirm', [PaymentController::class, 'confirm']);
        Route::post('/payments/{payment}/simulate-psp', [PspSimulatorController::class, 'initiate']);

        // Litiges (Disputes)
        Route::post('/payments/{payment}/disputes', [DisputeController::class, 'store']);
        Route::get('/disputes', [DisputeController::class, 'index']);
        Route::post('/disputes/{dispute}/resolve', [DisputeController::class, 'resolve']);

        // Revenus et Retraits
        Route::get('/profits/summary', [WithdrawalController::class, 'summary']);
        Route::get('/profits', [WithdrawalController::class, 'profits']);
        Route::post('/withdrawals', [WithdrawalController::class, 'store']);
        Route::get('/withdrawals', [WithdrawalController::class, 'index']);

        // Admin / Responsable (F13)
        Route::get('/admin/disputes', [AdminController::class, 'disputes']);
        Route::get('/admin/intervenants', [AdminController::class, 'intervenants']);
        Route::post('/admin/intervenants/{id}/validate', [AdminController::class, 'validateIntervenant']);
    });
});