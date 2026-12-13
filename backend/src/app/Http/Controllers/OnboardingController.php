<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreOnboardingRequest;
use App\Models\Area;
use App\Models\Dominio;
use App\Models\Organizacao;
use App\Models\Papel;
use App\Models\User;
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
    public function store(StoreOnboardingRequest $request): JsonResponse
    {
        $dados = $request->validated();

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
            ]);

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
        ], 201);
    }
}
