<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DetectionAlert;
use Illuminate\Support\Facades\Auth;

class AlertController extends Controller
{
    // Lister toutes les alertes (réservé au responsable)
    public function index()
    {
        $user = Auth::user();
        if ($user->role !== 'responsable' && $user->role !== 'admin') {
            return response()->json(['message' => 'Non autorisé. Réservé au responsable.'], 403);
        }

        $alerts = DetectionAlert::with(['user:id,name', 'mission:id'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($alerts);
    }

    // Marquer une alerte comme traitée
    public function handle(DetectionAlert $alert)
    {
        $user = Auth::user();
        if ($user->role !== 'responsable' && $user->role !== 'admin') {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        $alert->update([
            'status' => 'handled',
            'handled_by' => $user->id,
            'handled_at' => now(),
        ]);

        return response()->json($alert);
    }
}