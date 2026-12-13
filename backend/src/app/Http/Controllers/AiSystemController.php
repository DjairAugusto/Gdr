<?php

namespace App\Http\Controllers;

use App\Models\Area;
use App\Models\Ativo;
use App\Models\EventoAuditoria;
use App\Models\SistemaIa;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AiSystemController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $organizationId = $this->organizationId($request);
        $systems = $this->restrictToAssignedArea(
            SistemaIa::query()->where('organizacao_id', $organizationId),
            $request->user(),
        )
            ->with(['area:id,nome', 'usuario:id,name', 'ativos' => function ($query) use ($request): void {
                $query->select(['ativos.id', 'ativos.nome']);
                if (\App\Support\RolePermissions::isAreaScoped($request->user())) {
                    $query->where('ativos.area_id', $request->user()->area_id ?? 0);
                }
            }])
            ->orderByDesc('updated_at')
            ->get();

        return response()->json([
            'areas' => $this->restrictToAssignedArea(
                Area::query()->where('organizacao_id', $organizationId),
                $request->user(),
            )->orderBy('nome')->get(['id', 'nome']),
            'assets' => $this->restrictToAssignedArea(
                Ativo::query()->whereHas('area', static fn (Builder $query) => $query->where('organizacao_id', $organizationId)),
                $request->user(),
            )
                ->with('area:id,nome', 'dominio:id,nome')
                ->orderBy('nome')
                ->get()
                ->map(static fn (Ativo $asset): array => [
                    'id' => $asset->id,
                    'name' => $asset->nome,
                    'area' => $asset->area?->nome,
                    'domain' => $asset->dominio?->nome,
                ])->values(),
            'systems' => $systems->map(static fn (SistemaIa $system): array => [
                'id' => $system->id,
                'name' => $system->nome,
                'version' => $system->versao,
                'type' => $system->tipo,
                'stage' => $system->estagio,
                'technical_owner' => $system->responsavel_tecnico,
                'area_id' => $system->area_id,
                'area' => $system->area?->nome,
                'owner' => $system->usuario?->name,
                'purpose' => $system->finalidade,
                'data_sources' => $system->fontes_dados,
                'data_source_ids' => $system->ativos->pluck('id')->values(),
                'uses_personal_data' => $system->usa_dados_pessoais,
                'risk_level' => $system->nivel_risco,
                'risks_controls' => $system->riscos_controles,
                'status' => $system->status,
            ])->values(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $organizationId = $this->organizationId($request);
        $data = $this->validated($request, $organizationId);
        $this->assertAreaAccess($request, (int) $data['attributes']['area_id']);

        $system = SistemaIa::create([
            'organizacao_id' => $organizationId,
            'user_id' => $request->user()->id,
            ...$data['attributes'],
        ]);
        $system->ativos()->sync($data['data_source_ids']);
        EventoAuditoria::record($request->user(), 'Criar', 'IA', 'SistemaIa', $system->id, 'Modelo de IA cadastrado: '.$system->nome);

        return response()->json(['id' => $system->id, 'name' => $system->nome], 201);
    }

    public function update(Request $request, int $systemId): JsonResponse
    {
        $organizationId = $this->organizationId($request);
        $system = SistemaIa::query()->where('organizacao_id', $organizationId)->findOrFail($systemId);
        $this->assertAreaAccess($request, (int) $system->area_id);

        $data = $this->validated($request, $organizationId);
        $this->assertAreaAccess($request, (int) $data['attributes']['area_id']);

        $system->update($data['attributes']);
        $system->ativos()->sync($data['data_source_ids']);
        EventoAuditoria::record($request->user(), 'Atualizar', 'IA', 'SistemaIa', $system->id, 'Modelo de IA atualizado: '.$system->nome);

        return response()->json(['id' => $system->id, 'name' => $system->nome]);
    }

    public function destroy(Request $request, int $systemId): JsonResponse
    {
        $system = SistemaIa::query()->where('organizacao_id', $this->organizationId($request))->findOrFail($systemId);
        $this->assertAreaAccess($request, (int) $system->area_id);

        $name = $system->nome;
        $system->delete();
        EventoAuditoria::record($request->user(), 'Excluir', 'IA', 'SistemaIa', $systemId, 'Modelo de IA excluído: '.$name);

        return response()->json(null, 204);
    }

    private function validated(Request $request, int $organizationId): array
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'version' => ['nullable', 'string', 'max:50'],
            'type' => ['required', 'string', 'max:255'],
            'stage' => ['required', 'string', 'max:255'],
            'technical_owner' => ['required', 'string', 'max:255'],
            'area_id' => [
                'required',
                'integer',
                Rule::exists('areas', 'id')->where('organizacao_id', $organizationId),
            ],
            'purpose' => ['required', 'string', 'max:4000'],
            'data_source_ids' => ['present', 'array'],
            'data_source_ids.*' => ['integer', 'distinct'],
            'uses_personal_data' => ['required', 'boolean'],
            'risk_level' => ['required', Rule::in(['Baixo', 'Medio', 'Alto', 'Critico'])],
            'risks_controls' => ['required', 'string', 'max:4000'],
            'status' => ['required', Rule::in(['Em Avaliacao', 'Aprovado', 'Restrito', 'Descontinuado'])],
        ]);

        $assetsQuery = Ativo::query()
            ->whereIn('id', $data['data_source_ids'])
            ->whereHas('area', static fn (Builder $query) => $query->where('organizacao_id', $organizationId));
        if (\App\Support\RolePermissions::isAreaScoped($request->user())) {
            $assetsQuery->where('area_id', $request->user()->area_id ?? 0);
        }
        $belongsToOrganization = $assetsQuery->count();
        abort_unless($belongsToOrganization === count($data['data_source_ids']), 422, 'Uma ou mais fontes de dados não pertencem à organização.');

        return [
            'attributes' => [
                'area_id' => $data['area_id'],
                'nome' => $data['name'],
                'versao' => $data['version'] ?? null,
                'tipo' => $data['type'],
                'estagio' => $data['stage'],
                'responsavel_tecnico' => $data['technical_owner'],
                'finalidade' => $data['purpose'],
                'usa_dados_pessoais' => $data['uses_personal_data'],
                'nivel_risco' => $data['risk_level'],
                'riscos_controles' => $data['risks_controls'],
                'status' => $data['status'],
            ],
            'data_source_ids' => $data['data_source_ids'],
        ];
    }
}
