<?php

namespace App\Http\Controllers;

use App\Models\Area;
use App\Models\EventoAuditoria;
use App\Models\Papel;
use App\Models\User;
use App\Support\UserInvitationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class UserManagementController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $organizationId = $this->organizationId($request);
        $users = User::query()
            ->where('organizacao_id', $organizationId)
            ->with(['papel:id,nome', 'area:id,nome'])
            ->orderBy('name')
            ->get(['id', 'name', 'email', 'papel_id', 'area_id', 'ativo']);
        $areas = Area::query()->where('organizacao_id', $organizationId)->orderBy('nome')->get(['id', 'nome']);

        return response()->json([
            'users' => $users->map(static fn (User $user): array => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role_id' => $user->papel_id,
                'role' => $user->papel?->nome,
                'area_id' => $user->area_id,
                'area' => $user->area?->nome,
                'active' => $user->ativo,
            ])->values(),
            'roles' => Papel::query()->orderBy('nome')->get(['id', 'nome']),
            'areas' => $areas,
        ]);
    }

    public function invite(Request $request, UserInvitationService $invitations): JsonResponse
    {
        $this->authorizeManagement($request);
        $organizationId = $this->organizationId($request);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'role_id' => ['required', 'integer', 'exists:papeis,id'],
            'area_id' => [
                'required',
                'integer',
                Rule::exists('areas', 'id')->where('organizacao_id', $organizationId),
            ],
        ]);

        [$user, $mailMode] = DB::transaction(function () use ($data, $organizationId, $invitations, $request): array {
            $user = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => Str::password(48),
                'papel_id' => $data['role_id'],
                'organizacao_id' => $organizationId,
                'area_id' => $data['area_id'],
                'ativo' => false,
            ]);
            $mailMode = $invitations->send($user);
            EventoAuditoria::record($request->user(), 'Convidar', 'Usuários', 'Usuario', $user->id, 'Convite criado para '.$user->email.'.');

            return [$user, $mailMode];
        });

        return response()->json([
            'id' => $user->id,
            'message' => 'Convite registrado.',
            'mail_mode' => $mailMode,
        ], 201);
    }

    public function update(Request $request, int $userId): JsonResponse
    {
        $this->authorizeManagement($request);
        $organizationId = $this->organizationId($request);
        $user = User::query()->where('organizacao_id', $organizationId)->findOrFail($userId);
        abort_unless($user->id !== $request->user()->id, 409, 'Não é permitido alterar o próprio acesso por esta tela.');
        $data = $request->validate([
            'role_id' => ['required', 'integer', 'exists:papeis,id'],
            'area_id' => [
                'required',
                'integer',
                Rule::exists('areas', 'id')->where('organizacao_id', $organizationId),
            ],
            'active' => ['required', 'boolean'],
        ]);
        $user->update([
            'papel_id' => $data['role_id'],
            'area_id' => $data['area_id'],
            'ativo' => $data['active'],
        ]);
        EventoAuditoria::record($request->user(), 'Atualizar acesso', 'Usuários', 'Usuario', $user->id, 'Perfil ou acesso atualizado para '.$user->email.'.');

        return response()->json(['id' => $user->id, 'active' => $user->ativo]);
    }

    private function authorizeManagement(Request $request): void
    {
        abort_unless(
            $request->user()->papel()->where('nome', 'CDO / Comitê de Governança')->exists(),
            403,
            'Somente o perfil CDO / Comitê de Governança pode gerenciar usuários.',
        );
    }
}
