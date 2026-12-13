<?php

namespace App\Http\Controllers;

use App\Models\ConviteUsuario;
use App\Models\EventoAuditoria;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class InvitationController extends Controller
{
    public function accept(Request $request): JsonResponse
    {
        $data = $request->validate([
            'token' => ['required', 'string', 'size:64'],
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $invitation = ConviteUsuario::query()
            ->where('token_hash', hash('sha256', $data['token']))
            ->whereNull('accepted_at')
            ->where('expires_at', '>', now())
            ->with('usuario')
            ->first();

        abort_unless($invitation && $invitation->usuario->email === $data['email'], 422, 'O convite é inválido ou expirou.');

        DB::transaction(function () use ($invitation, $data): void {
            $invitation->usuario->update([
                'password' => $data['password'],
                'ativo' => true,
            ]);
            $invitation->update(['accepted_at' => now()]);
            EventoAuditoria::record(
                $invitation->usuario,
                'Aceitar convite',
                'Usuários',
                'Usuario',
                $invitation->usuario->id,
                'Convite de acesso aceito.',
            );
        });

        return response()->json(['message' => 'Convite aceito. Você já pode entrar com sua nova senha.']);
    }
}
