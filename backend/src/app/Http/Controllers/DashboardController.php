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
use App\Support\RolePermissions;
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

        $canViewStructure = RolePermissions::allows($user, RolePermissions::STRUCTURE_VIEW);
        $canViewMaturity = RolePermissions::allows($user, RolePermissions::MATURITY_VIEW);
        $canViewInitiatives = RolePermissions::allows($user, RolePermissions::INITIATIVES_VIEW);
        $canViewPolicies = RolePermissions::allows($user, RolePermissions::POLICIES_VIEW);

        $dimensoes = $canViewMaturity ? Dimensao::query()
            ->where('organizacao_id', $organizacaoId)
            ->orderBy('nome')
            ->get(['id', 'nome']) : collect();

        $areas = $canViewStructure
            ? $this->restrictToAssignedArea(
                Area::query()->where('organizacao_id', $organizacaoId),
                $user,
            )
                ->with('usuario:id,name')
                ->orderBy('nome')
                ->get(['id', 'organizacao_id', 'user_id', 'nome'])
            : collect();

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

        $iniciativas = function () use ($organizacaoId, $user) {
            return $this->restrictToAssignedArea(
                Iniciativa::query()->whereHas(
                    'usuario',
                    static function (Builder $query) use ($organizacaoId): void {
                        $query->where('organizacao_id', $organizacaoId);
                    }
                ),
                $user,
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

        $ativosDaOrganizacao = function () use ($organizacaoId, $user) {
            return $this->restrictToAssignedArea(
                Ativo::query()->whereHas(
                'area',
                static function (Builder $query) use ($organizacaoId): void {
                    $query->where('organizacao_id', $organizacaoId);
                }
                ),
                $user,
            );
        };

        return response()->json([
            'organization' => [
                'id' => $organizacao->id,
                'name' => $organizacao->nome,
            ],
            'summary' => [
                'areas_count' => $canViewStructure ? $areas->count() : 0,
                'domains_count' => $canViewStructure ? Dominio::query()->whereIn('area_id', $areas->pluck('id'))->count() : 0,
                'assets_count' => $canViewStructure ? $ativosDaOrganizacao()->count() : 0,
                'sensitive_assets_count' => $canViewStructure ? $ativosDaOrganizacao()->where('sensibilidade', 'Sensivel')->count() : 0,
                'published_policies_count' => $canViewPolicies ? $politicas()->where('status', 'Publicada')->count() : 0,
                'policies_in_review_count' => $canViewPolicies ? $politicas()->where('status', 'Em Revisao')->count() : 0,
                'completed_initiatives_count' => $canViewInitiatives ? $iniciativas()->where('status', 'Concluida')->count() : 0,
                'non_cancelled_initiatives_count' => $canViewInitiatives ? $iniciativas()->where('status', '!=', 'Cancelada')->count() : 0,
            ],
            'maturity' => [
                'overall_score' => $canViewMaturity ? $media($maturidades) : null,
                'dimensions' => $canViewMaturity ? $dimensoesPainel : [],
                'areas' => $canViewMaturity ? $areasPainel : [],
            ],
        ]);
    }
}
