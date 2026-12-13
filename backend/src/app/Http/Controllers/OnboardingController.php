<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreOnboardingRequest;
use App\Models\Area;
use App\Models\Dominio;
use App\Models\Organizacao;
use App\Models\Papel;
use App\Models\User;
use App\Models\Dimensao;
use App\Models\EventoAuditoria;
use App\Support\DamaDimensions;
use App\Support\UserInvitationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Throwable;

class OnboardingController extends Controller
{
    /**
     * Cria organização, usuário, área, domínio e membro da equipe de uma vez.
     * Se qualquer criação falhar, nada é persistido.
     */
    public function store(StoreOnboardingRequest $request, UserInvitationService $invitations): JsonResponse
    {
        $dados = $request->validated();

        $teamInvitationMailMode = 'log';

        DB::beginTransaction();
        try {
            $organizacao = Organizacao::create($dados['organizacao']);

            $papelUsuario = Papel::where('nome', 'CDO / Comitê de Governança')->firstOrFail();

            $usuario = User::create([
                ...$dados['usuario'],
                'papel_id' => $papelUsuario->id,
                'organizacao_id' => $organizacao->id,
            ]);

            $area = Area::create([
                'organizacao_id' => $organizacao->id,
                'user_id' => $usuario->id,
                'nome' => $dados['area']['nome'],
            ]);
            $usuario->update(['area_id' => $area->id]);

            $dominio = Dominio::create([
                'area_id' => $area->id,
                'nome' => $dados['dominio']['nome'],
                'descricao' => $dados['dominio']['descricao'],
            ]);

            $papelEquipe = Papel::where('nome', $dados['equipe']['papel'])->firstOrFail();

            $membro = User::create([
                'name' => $dados['equipe']['name'],
                'email' => $dados['equipe']['email'],
                'password' => Str::password(16),
                'papel_id' => $papelEquipe->id,
                'organizacao_id' => $organizacao->id,
                'area_id' => $area->id,
                'ativo' => false,
            ]);
            $teamInvitationMailMode = $invitations->send($membro);

            foreach (DamaDimensions::ITEMS as [$nome, $pergunta]) {
                Dimensao::create([
                    'organizacao_id' => $organizacao->id,
                    'nome' => $nome,
                    'pergunta' => $pergunta,
                ]);
            }

            EventoAuditoria::record(
                $usuario,
                'Criar',
                'Estrutura',
                'Organizacao',
                $organizacao->id,
                'Organização criada pelo fluxo de onboarding.',
            );

            DB::commit();
        } catch (Throwable $e) {
            DB::rollBack();

            Log::error('Falha no onboarding: '.$e->getMessage(), ['exception' => $e]);

            return response()->json([
                'message' => 'Não foi possível concluir o onboarding. Nenhum dado foi salvo.',
            ], 500);
        }

        return response()->json([
            'organizacao' => $organizacao,
            'usuario' => $usuario,
            'area' => $area,
            'dominio' => $dominio,
            'equipe' => $membro,
            'equipe_convite' => ['mail_mode' => $teamInvitationMailMode],
        ], 201);
    }
}
