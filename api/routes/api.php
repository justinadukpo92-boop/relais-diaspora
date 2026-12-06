<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\MissionController;
use App\Http\Controllers\Api\OfferController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\PspWebhookController;
use App\Http\Controllers\Api\RequestController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::post('/auth/register', [AuthController::class, 'register']);
    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
    Route::post('/auth/verify-otp', [AuthController::class, 'verifyOtp'])->middleware('throttle:10,1');

    // PSP simulé : webhook public, sécurisé par signature HMAC (pas de Sanctum).
    Route::post('/webhooks/psp', [PspWebhookController::class, 'handle']);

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
        Route::get('/missions/{mission}/messages', [MessageController::class, 'index']);
        Route::post('/missions/{mission}/messages', [MessageController::class, 'store']);
        Route::post('/missions/{mission}/call-token', [MissionController::class, 'callToken']);

        Route::post('/payments', [PaymentController::class, 'store']);
        Route::post('/payments/{payment}/dispute', [PaymentController::class, 'dispute']);
        Route::post('/payments/{payment}/confirm', [PaymentController::class, 'confirm']);
    });
});
