<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Request as ServiceRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class RequestController extends Controller
{
    /**
     * GET /api/v1/requests — demandes accessibles à l'utilisateur.
     * client → les siennes ; intervenant → les publiées ; admin/responsable → toutes.
     */
    public function index(Request $request): JsonResponse
    {
        $query = ServiceRequest::query()->with('client:id,name');

        match ($request->user()->role) {
            'client' => $query->where('client_id', $request->user()->id),
            'intervenant' => $query->where('status', 'published'),
            default => null,
        };

        return response()->json($query->latest()->get());
    }

    /**
     * POST /api/v1/requests — publier une demande (réservé au rôle client).
     */
    public function store(Request $request): JsonResponse
    {
        abort_if($request->user()->role !== 'client', 403, 'Seul un client peut publier une demande.');

        $data = $request->validate([
            'type' => ['required', Rule::in(['course', 'service', 'maison', 'construction'])],
            'title' => ['required', 'string', 'max:120'],
            'description' => ['required', 'string'],
            'budget_xof' => ['required', 'integer', 'min:0'],
            'location' => ['required', 'string'],
            'deadline' => ['nullable', 'date'],
            'metadata' => ['nullable', 'array'],
        ]);

        $serviceRequest = ServiceRequest::create([
            ...$data,
            'client_id' => $request->user()->id,
            'status' => 'published',
        ]);

        return response()->json($serviceRequest, 201);
    }

    /**
     * GET /api/v1/requests/{request} — détail (propriétaire client ou intervenant).
     */
    public function show(Request $request, ServiceRequest $serviceRequest): JsonResponse
    {
        $user = $request->user();
        $isOwner = $serviceRequest->client_id === $user->id;

        abort_unless(
            $isOwner || in_array($user->role, ['intervenant', 'responsable', 'admin'], true),
            403
        );

        return response()->json(
            $serviceRequest->load(['client:id,name', 'offers.intervenant:id,name'])
        );
    }
}
