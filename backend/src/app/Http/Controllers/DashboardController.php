<?php

namespace App\Http\Controllers;

use App\Models\Area;
use App\Models\Ativo;
use App\Models\Dimensao;
use App\Models\Dominio;
use App\Models\Iniciativa;
use App\Models\Maturidade;
use App\Models\Organizacao;
use App\Models\Politica;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

class DashboardController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $user = $request->user();
        $organizacaoId = $user->organizacao_id;
        $organizacao = Organizacao::find($organizacaoId);

        if (! $organizacao) {
            return response()->json([
                'message' => 'O usuário autenticado não está associado a uma organização.',
            ], 422);
        }

        $dimensoes = Dimensao::query()
            ->where('organizacao_id', $organizacaoId)
            ->orderBy('nome')
            ->get(['id', 'nome']);

        $areas = Area::query()
            ->where('organizacao_id', $organizacaoId)
            ->with('usuario:id,name')
            ->orderBy('nome')
            ->get(['id', 'organizacao_id', 'user_id', 'nome']);

        $maturidades = Maturidade::query()
            ->where('organizacao_id', $organizacaoId)
            ->whereIn('area_id', $areas->pluck('id'))
            ->whereIn('dimensao_id', $dimensoes->pluck('id'))
            ->get(['id', 'dimensao_id', 'area_id', 'valor', 'updated_at']);

        $media = static function (Collection $registros): ?float {
            return $registros->isEmpty()
                ? null
                : round((float) $registros->avg('valor'), 1);
        };

        $dimensoesPainel = $dimensoes->map(static function (Dimensao $dimensao) use ($maturidades, $media): array {
            $registros = $maturidades->where('dimensao_id', $dimensao->id);

            return [
                'id' => $dimensao->id,
                'name' => $dimensao->nome,
                'score' => $media($registros),
                'assessment_count' => $registros->count(),
            ];
        })->values();

        $areasPainel = $areas->map(static function (Area $area) use ($dimensoes, $maturidades, $media): array {
            $registrosArea = $maturidades->where('area_id', $area->id);
            $ultimaAvaliacao = $registrosArea->max('updated_at');

            return [
                'id' => $area->id,
                'name' => $area->nome,
                'owner' => $area->usuario?->name,
                'score' => $media($registrosArea),
                'assessed_at' => $ultimaAvaliacao?->toISOString(),
                'dimension_scores' => $dimensoes->map(static function (Dimensao $dimensao) use ($registrosArea, $media): array {
                    $registrosDimensao = $registrosArea->where('dimensao_id', $dimensao->id);

                    return [
                        'dimension_id' => $dimensao->id,
                        'score' => $media($registrosDimensao),
                    ];
                })->values(),
            ];
        })->values();

        $iniciativas = static function () use ($organizacaoId) {
            return Iniciativa::query()->whereHas(
                'usuario',
                static function (Builder $query) use ($organizacaoId): void {
                    $query->where('organizacao_id', $organizacaoId);
                }
            );
        };
        $politicas = static function () use ($organizacaoId) {
            return Politica::query()->whereHas(
                'usuario',
                static function (Builder $query) use ($organizacaoId): void {
                    $query->where('organizacao_id', $organizacaoId);
                }
            );
        };

        $ativosDaOrganizacao = static function () use ($organizacaoId) {
            return Ativo::query()->whereHas(
                'area',
                static function (Builder $query) use ($organizacaoId): void {
                    $query->where('organizacao_id', $organizacaoId);
                }
            );
        };

        return response()->json([
            'organization' => [
                'id' => $organizacao->id,
                'name' => $organizacao->nome,
            ],
            'summary' => [
                'areas_count' => $areas->count(),
                'domains_count' => Dominio::query()->whereHas(
                    'area',
                    static function (Builder $query) use ($organizacaoId): void {
                        $query->where('organizacao_id', $organizacaoId);
                    }
                )->count(),
                'assets_count' => $ativosDaOrganizacao()->count(),
                'sensitive_assets_count' => $ativosDaOrganizacao()->where('sensibilidade', 'Sensivel')->count(),
                'published_policies_count' => $politicas()->where('status', 'Publicada')->count(),
                'policies_in_review_count' => $politicas()->where('status', 'Em Revisao')->count(),
                'completed_initiatives_count' => $iniciativas()->where('status', 'Concluida')->count(),
                'non_cancelled_initiatives_count' => $iniciativas()->where('status', '!=', 'Cancelada')->count(),
            ],
            'maturity' => [
                'overall_score' => $media($maturidades),
                'dimensions' => $dimensoesPainel,
                'areas' => $areasPainel,
            ],
        ]);
    }
}
