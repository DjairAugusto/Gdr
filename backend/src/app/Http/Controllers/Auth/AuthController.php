<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Models\EventoAuditoria;
use App\Models\User;
use App\Support\RolePermissions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(LoginRequest $request): JsonResponse
    {
        $user = User::where('email', $request->validated('email'))->first();

        if (! $user || ! $user->ativo || ! Hash::check($request->validated('password'), $user->password)) {
            return response()->json(['message' => 'Credenciais inválidas.'], 401);
        }

        $token = $user->createToken('bff-access-token')->plainTextToken;
        EventoAuditoria::record($user, 'Entrar', 'Autenticação', 'Usuario', $user->id, 'Login realizado.');

        return response()->json([
            'access_token' => $token,
            'user' => $this->userPayload($user),
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'user' => $this->userPayload($request->user()),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        EventoAuditoria::record($request->user(), 'Sair', 'Autenticação', 'Usuario', $request->user()->id, 'Logout realizado.');
        $request->user()->currentAccessToken()->delete();

        return response()->json(null, 204);
    }

    private function userPayload(User $user): array
    {
        $user->loadMissing(['papel', 'organizacao:id,nome']);

        return array_merge($user->toArray(), [
            'permissions' => RolePermissions::permissionsFor($user),
        ]);
    }
}