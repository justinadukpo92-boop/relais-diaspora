<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Dispute;
use App\Models\IntervenantProfile;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
    /**
     * GET /api/v1/admin/disputes — liste des litiges (réservé responsable/admin).
     */
    public function disputes(Request $request): JsonResponse
    {
        $user = $request->user();

        abort_unless(
            $user->role === 'responsable' || $user->role === 'admin',
            403,
            'Non autorisé. Réservé au responsable.'
        );

        $disputes = Dispute::query()
            ->with(['payment.mission', 'openedBy', 'decidedBy'])
            ->latest()
            ->get();

        return response()->json($disputes);
    }

    /**
     * GET /api/v1/admin/intervenants — liste des intervenants (réservé responsable/admin).
     */
    public function intervenants(Request $request): JsonResponse
    {
        $user = $request->user();

        abort_unless(
            $user->role === 'responsable' || $user->role === 'admin',
            403,
            'Non autorisé. Réservé au responsable.'
        );

        $intervenants = IntervenantProfile::query()
            ->with('user')
            ->latest()
            ->get()
            ->map(function ($profile) {
                return [
                    'id' => $profile->id,
                    'user_id' => $profile->user_id,
                    'name' => $profile->user->name,
                    'email' => $profile->user->email,
                    'phone' => $profile->user->phone,
                    'doc_ref' => $profile->doc_ref,
                    'validated_at' => $profile->validated_at,
                ];
            });

        return response()->json($intervenants);
    }

    /**
     * POST /api/v1/admin/intervenants/{id}/validate — valider ou rejeter un intervenant.
     */
    public function validateIntervenant(Request $request, int $id): JsonResponse
    {
        $user = $request->user();

        abort_unless(
            $user->role === 'responsable' || $user->role === 'admin',
            403,
            'Non autorisé. Réservé au responsable.'
        );

        $data = $request->validate([
            'decision' => ['required', 'in:validate,reject'],
        ]);

        $profile = IntervenantProfile::findOrFail($id);

        abort_if($profile->validated_at !== null, 409, 'Ce profil est déjà traité.');

        DB::transaction(function () use ($profile, $data, $user) {
            if ($data['decision'] === 'validate') {
                $profile->update(['validated_at' => now()]);
                $profile->user->update(['status' => 'active']);
            } else {
                $profile->user->update(['status' => 'restricted']);
            }
        });

        return response()->json(['message' => 'Intervenant traité avec succès.']);
    }
}
