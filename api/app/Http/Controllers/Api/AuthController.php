<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\IntervenantProfile;
use App\Models\OtpCode;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * POST /api/v1/auth/register
     */
    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:190', 'unique:users,email'],
            'phone' => ['required', 'string', 'max:20', 'unique:users,phone', 'regex:/^\+?[0-9 ]{8,20}$/'],
            'password' => ['required', 'string', 'min:8'],
            'role' => ['required', Rule::in(['client', 'intervenant'])],
        ]);

        $user = User::create([
            ...$data,
            // Un intervenant reste 'pending' jusqu'à validation back-office ;
            // un client est actif dès l'inscription.
            'status' => $data['role'] === 'intervenant' ? 'pending' : 'active',
        ]);

        if ($user->role === 'intervenant') {
            IntervenantProfile::create(['user_id' => $user->id]);
        }

        return response()->json($this->userPayload($user), 201);
    }

    /**
     * POST /api/v1/auth/login — vérifie le mot de passe puis émet un OTP simulé.
     */
    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $data['email'])->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            return response()->json([
                'message' => 'Identifiants invalides.',
                'errors' => ['email' => ['Identifiants invalides.']],
            ], 401);
        }

        $code = $this->generateOtp();

        // Invalide les OTP précédents non consommés pour cet email.
        OtpCode::where('email', $user->email)
            ->whereNull('consumed_at')
            ->update(['consumed_at' => now()]);

        OtpCode::create([
            'email' => $user->email,
            'code_hash' => Hash::make($code),
            'attempts' => 0,
            'expires_at' => now()->addMinutes((int) config('auth.otp.ttl_minutes')),
        ]);

        $response = ['message' => 'OTP envoyé.'];

        // OTP simulé : exposé en dev/local pour le front sans passer par un SMS.
        if (config('auth.otp.expose_in_dev')) {
            $response['otp'] = $code;
        }

        return response()->json($response);
    }

    /**
     * POST /api/v1/auth/verify-otp — valide l'OTP et émet un token Sanctum.
     */
    public function verifyOtp(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'code' => ['required', 'string', 'regex:/^[0-9]{6}$/'],
        ]);

        $otp = OtpCode::where('email', $data['email'])
            ->whereNull('consumed_at')
            ->latest('id')
            ->first();

        if (! $otp || $otp->expires_at->isPast()) {
            throw ValidationException::withMessages([
                'code' => ['Code invalide ou expiré.'],
            ]);
        }

        if ($otp->attempts >= (int) config('auth.otp.max_attempts')) {
            throw ValidationException::withMessages([
                'code' => ['Trop de tentatives. Reconnectez-vous pour recevoir un nouveau code.'],
            ]);
        }

        if (! Hash::check($data['code'], $otp->code_hash)) {
            $otp->increment('attempts');

            throw ValidationException::withMessages([
                'code' => ['Code incorrect.'],
            ]);
        }

        $otp->update(['consumed_at' => now()]);

        $user = User::where('email', $data['email'])->firstOrFail();

        return response()->json([
            'token' => $user->createToken('api')->plainTextToken,
            'user' => $this->userPayload($user),
        ]);
    }

    /**
     * GET /api/v1/auth/me
     */
    public function me(Request $request): JsonResponse
    {
        return response()->json($this->userPayload($request->user()));
    }

    /**
     * POST /api/v1/auth/logout — révoque le token courant.
     */
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(null, 204);
    }

    private function generateOtp(): string
    {
        $length = (int) config('auth.otp.length');

        return str_pad((string) random_int(0, (10 ** $length) - 1), $length, '0', STR_PAD_LEFT);
    }

    private function userPayload(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'role' => $user->role,
            'status' => $user->status,
        ];
    }
}
