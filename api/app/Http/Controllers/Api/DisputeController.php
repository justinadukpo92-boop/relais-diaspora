<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Dispute;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class DisputeController extends Controller
{
    // Le client ou l'intervenant ouvre un litige
    public function store(Request $request, Payment $payment)
    {
        $user = Auth::user();
        $mission = $payment->mission;

        // Vérifier que l'utilisateur fait partie de la mission
        if ($user->id !== $mission->request->client_id && $user->id !== $mission->offer->intervenant_id) {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        // Vérifier que le paiement est dans un état qui permet un litige
        if (!in_array($payment->status, ['escrowed', 'awaiting_confirmation'])) {
            return response()->json(['message' => 'Ce paiement ne peut pas faire l\'objet d\'un litige.'], 409);
        }

        $validated = $request->validate([
            'reason' => 'required|string|max:1000',
        ]);

        $dispute = Dispute::create([
            'payment_id' => $payment->id,
            'opened_by' => $user->id,
            'reason' => $validated['reason'],
            'status' => 'open',
        ]);

        // Mettre à jour le statut du paiement
        $payment->update(['status' => 'disputed']);

        return response()->json($dispute, 201);
    }

    // Le responsable liste tous les litiges
    public function index()
    {
        $user = Auth::user();
        if ($user->role !== 'responsable' && $user->role !== 'admin') {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        $disputes = Dispute::with(['payment.mission', 'openedBy:id,name'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($disputes);
    }

    // Le responsable tranche le litige
    public function resolve(Request $request, Dispute $dispute)
    {
        $user = Auth::user();
        if ($user->role !== 'responsable' && $user->role !== 'admin') {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        $validated = $request->validate([
            'decision' => 'required|string|in:pay_intervenant,refund_client',
            'note' => 'nullable|string|max:1000',
        ]);

        $dispute->update([
            'status' => 'resolved',
            'decision' => $validated['decision'],
            'decided_by' => $user->id,
            'decided_at' => now(),
        ]);

        $payment = $dispute->payment;
        
        if ($validated['decision'] === 'pay_intervenant') {
            $payment->update(['status' => 'closed']); // On considère que l'argent va à l'intervenant
        } else {
            $payment->update(['status' => 'refunded']); // Remboursement (simulé)
        }

        return response()->json($dispute->fresh());
    }
}