<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DeliveryCode;
use App\Models\Mission;
use App\Models\Offer;
use App\Models\Payment;
use App\Models\PaymentEvent;
use App\Models\Request as ServiceRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class OfferController extends Controller
{
    /**
     * POST /api/v1/requests/{serviceRequest}/offers — proposer une offre.
     * Réservé aux intervenants **validés** par le back-office.
     */
    public function store(Request $request, ServiceRequest $serviceRequest): JsonResponse
    {
        $user = $request->user();

        abort_unless($user->role === 'intervenant', 403, 'Réservé aux intervenants.');
        abort_unless($user->intervenantProfile?->validated_at !== null, 403, 'Intervenant non validé.');
        abort_unless($serviceRequest->status === 'published', 409, 'Cette demande ne reçoit plus d\'offres.');
        abort_if($serviceRequest->client_id === $user->id, 422, 'Impossible de proposer une offre sur sa propre demande.');
        abort_if(
            $serviceRequest->offers()->where('intervenant_id', $user->id)->exists(),
            409,
            'Vous avez déjà proposé une offre sur cette demande.'
        );

        $data = $request->validate([
            'price_xof' => ['required', 'integer', 'min:0'],
            'delay_hours' => ['required', 'integer', 'min:1'],
            'message' => ['nullable', 'string'],
        ]);

        $offer = Offer::create([
            ...$data,
            'request_id' => $serviceRequest->id,
            'intervenant_id' => $user->id,
            'status' => 'pending',
        ]);

        return response()->json($offer->load('intervenant:id,name'), 201);
    }

    /**
     * GET /api/v1/requests/{serviceRequest}/offers — offres d'une demande.
     * Réservé au client propriétaire.
     */
    public function index(Request $request, ServiceRequest $serviceRequest): JsonResponse
    {
        abort_unless($serviceRequest->client_id === $request->user()->id, 403);

        return response()->json(
            $serviceRequest->offers()->with('intervenant:id,name')->latest()->get()
        );
    }

    /**
     * POST /api/v1/offers/{offer}/accept — le client accepte : crée la mission,
     * fige le montant du paiement et génère le code de remise.
     */
    public function accept(Request $request, Offer $offer): JsonResponse
    {
        $serviceRequest = $offer->request;

        abort_unless($serviceRequest->client_id === $request->user()->id, 403);
        abort_unless($offer->status === 'pending', 409, 'Offre déjà traitée.');
        abort_unless($serviceRequest->status === 'published', 409, 'Une mission existe déjà pour cette demande.');

        $mission = DB::transaction(function () use ($offer, $serviceRequest) {
            $offer->update(['status' => 'accepted']);

            // Les autres offres pendantes sont implicitement rejetées.
            $serviceRequest->offers()
                ->where('status', 'pending')
                ->where('id', '!=', $offer->id)
                ->update(['status' => 'rejected']);

            $serviceRequest->update(['status' => 'assigned']);

            $mission = Mission::create([
                'request_id' => $serviceRequest->id,
                'offer_id' => $offer->id,
                'status' => 'assigned',
            ]);

            // Code de remise 6 chiffres — hashé (vérif client) + chiffré (affichage intervenant).
            $code = $this->generateCode();
            DeliveryCode::create([
                'mission_id' => $mission->id,
                'code_hash' => Hash::make($code),
                'code_enc' => $code,
            ]);

            // Séquestre : montant figé = prix de l'offre acceptée.
            $payment = Payment::create([
                'mission_id' => $mission->id,
                'amount_xof' => $offer->price_xof,
                'status' => 'initiated',
            ]);

            PaymentEvent::create([
                'payment_id' => $payment->id,
                'type' => 'offer_accepted',
                'payload' => ['offer_id' => $offer->id, 'amount_xof' => $offer->price_xof],
            ]);

            return $mission;
        });

        return response()->json(
            $mission->load(['request', 'offer.intervenant:id,name', 'payment']),
            201
        );
    }

    /**
     * POST /api/v1/offers/{offer}/reject — le client rejette une offre.
     */
    public function reject(Request $request, Offer $offer): JsonResponse
    {
        abort_unless($offer->request->client_id === $request->user()->id, 403);
        abort_unless($offer->status === 'pending', 409, 'Offre déjà traitée.');

        $offer->update(['status' => 'rejected']);

        return response()->json($offer);
    }

    private function generateCode(): string
    {
        return str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    }
}
