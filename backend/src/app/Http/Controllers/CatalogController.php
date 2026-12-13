<?php

namespace App\Http\Controllers;

use App\Models\Area;
use App\Models\Ativo;
use App\Models\Dominio;
use App\Models\EventoAuditoria;
use App\Models\User;
use App\Support\RolePermissions;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CatalogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $organizationId = $this->organizationId($request);
        $user = $request->user();
        $areas = $this->restrictToAssignedArea(
            Area::query()->where('organizacao_id', $organizationId),
            $user,
        )
            ->with([
                'usuario:id,name',
                'dominios' => static fn ($query) => $query->orderBy('nome'),
                'dominios.ativos' => static fn ($query) => $query->orderBy('nome'),
            ])
            ->orderBy('nome')
            ->get();

        return response()->json([
            'areas' => $areas->map(static fn (Area $area): array => [
                'id' => $area->id,
                'name' => $area->nome,
                'owner_id' => $area->user_id,
                'owner' => $area->usuario?->name,
                'domains' => $area->dominios->map(static fn (Dominio $domain): array => [
                    'id' => $domain->id,
                    'name' => $domain->nome,
                    'description' => $domain->descricao,
                    'assets' => $domain->ativos->map(static fn (Ativo $asset): array => [
                        'id' => $asset->id,
                        'name' => $asset->nome,
                        'personal_data' => $asset->dados_pessoais,
                        'type' => $asset->tipo,
                        'criticality' => $asset->criticidade,
                        'sensitivity' => $asset->sensibilidade,
                        'purpose' => $asset->finalidade,
                        'retention' => $asset->retencao,
                        'legal_basis' => $asset->base_legal,
                    ])->values(),
                ])->values(),
            ])->values(),
            'members' => RolePermissions::allows($user, RolePermissions::AREAS_MANAGE)
                ? User::query()
                    ->where('organizacao_id', $organizationId)
                    ->where('ativo', true)
                    ->orderBy('name')
                    ->get(['id', 'name'])
                : [],
        ]);
    }

    public function storeArea(Request $request): JsonResponse
    {
        $organizationId = $this->organizationId($request);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'owner_id' => [
                'required',
                'integer',
                Rule::exists('users', 'id')->where('organizacao_id', $organizationId),
            ],
        ]);

        $area = Area::create([
            'organizacao_id' => $organizationId,
            'user_id' => $data['owner_id'],
            'nome' => $data['name'],
        ]);
        EventoAuditoria::record($request->user(), 'Criar', 'Estrutura', 'Area', $area->id, 'Área criada: '.$area->nome);

        return response()->json(['id' => $area->id, 'name' => $area->nome, 'owner_id' => $area->user_id], 201);
    }

    public function updateArea(Request $request, int $areaId): JsonResponse
    {
        $area = Area::query()->where('organizacao_id', $this->organizationId($request))->findOrFail($areaId);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'owner_id' => [
                'required',
                'integer',
                Rule::exists('users', 'id')->where('organizacao_id', $area->organizacao_id),
            ],
        ]);
        $area->update(['nome' => $data['name'], 'user_id' => $data['owner_id']]);
        EventoAuditoria::record($request->user(), 'Atualizar', 'Estrutura', 'Area', $area->id, 'Área atualizada: '.$area->nome);

        return response()->json(['id' => $area->id, 'name' => $area->nome, 'owner_id' => $area->user_id]);
    }

    public function destroyArea(Request $request, int $areaId): JsonResponse
    {
        $area = Area::query()->where('organizacao_id', $this->organizationId($request))->findOrFail($areaId);
        $name = $area->nome;
        try {
            $area->delete();
        } catch (QueryException $exception) {
            if (
                $exception->getCode() !== '23503'
                && ! str_contains(strtolower($exception->getMessage()), 'foreign key')
            ) {
                throw $exception;
            }

            return response()->json([
                'message' => 'Não é possível excluir esta área porque existem domínios, ativos, avaliações de maturidade ou outros registros vinculados.',
            ], 409);
        }
        EventoAuditoria::record($request->user(), 'Excluir', 'Estrutura', 'Area', $areaId, 'Área excluída: '.$name);

        return response()->json(null, 204);
    }

    public function storeDomain(Request $request): JsonResponse
    {
        $organizationId = $this->organizationId($request);
        $data = $request->validate([
            'area_id' => [
                'required',
                'integer',
                Rule::exists('areas', 'id')->where('organizacao_id', $organizationId),
            ],
            'name' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
        ]);
        $this->assertAreaAccess($request, (int) $data['area_id']);

        $domain = Dominio::create([
            'area_id' => $data['area_id'],
            'nome' => $data['name'],
            'descricao' => $data['description'],
        ]);
        EventoAuditoria::record($request->user(), 'Criar', 'Estrutura', 'Dominio', $domain->id, 'Domínio criado: '.$domain->nome);

        return response()->json(['id' => $domain->id, 'area_id' => $domain->area_id, 'name' => $domain->nome, 'description' => $domain->descricao], 201);
    }

    public function updateDomain(Request $request, int $domainId): JsonResponse
    {
        $organizationId = $this->organizationId($request);
        $domain = Dominio::query()
            ->whereHas('area', static fn (Builder $query) => $query->where('organizacao_id', $organizationId))
            ->findOrFail($domainId);
        $this->assertAreaAccess($request, (int) $domain->area_id);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
        ]);
        $domain->update(['nome' => $data['name'], 'descricao' => $data['description']]);
        EventoAuditoria::record($request->user(), 'Atualizar', 'Estrutura', 'Dominio', $domain->id, 'Domínio atualizado: '.$domain->nome);

        return response()->json(['id' => $domain->id, 'area_id' => $domain->area_id, 'name' => $domain->nome, 'description' => $domain->descricao]);
    }

    public function destroyDomain(Request $request, int $domainId): JsonResponse
    {
        $organizationId = $this->organizationId($request);
        $domain = Dominio::query()
            ->whereHas('area', static fn (Builder $query) => $query->where('organizacao_id', $organizationId))
            ->findOrFail($domainId);
        $this->assertAreaAccess($request, (int) $domain->area_id);

        $name = $domain->nome;
        $domain->delete();
        EventoAuditoria::record($request->user(), 'Excluir', 'Estrutura', 'Dominio', $domainId, 'Domínio excluído: '.$name);

        return response()->json(null, 204);
    }

    public function storeAsset(Request $request): JsonResponse
    {
        $organizationId = $this->organizationId($request);
        $data = $request->validate($this->assetRules($organizationId));
        $this->assertAreaAccess($request, (int) $data['area_id']);
        $this->assertDomainBelongsToArea((int) $data['domain_id'], (int) $data['area_id'], $organizationId);

        $asset = Ativo::create([
            'area_id' => $data['area_id'],
            'dominio_id' => $data['domain_id'],
            'user_id' => $request->user()->id,
            'nome' => $data['name'],
            'dados_pessoais' => $data['personal_data'],
            'tipo' => $data['type'],
            'criticidade' => $data['criticality'],
            'sensibilidade' => $data['sensitivity'],
            'finalidade' => $data['purpose'],
            'retencao' => $data['retention'],
            'base_legal' => $data['legal_basis'],
        ]);
        EventoAuditoria::record($request->user(), 'Criar', 'Dados', 'Ativo', $asset->id, 'Ativo catalogado: '.$asset->nome);

        return response()->json(['id' => $asset->id, 'name' => $asset->nome], 201);
    }

    public function updateAsset(Request $request, int $assetId): JsonResponse
    {
        $organizationId = $this->organizationId($request);
        $asset = Ativo::query()
            ->whereHas('area', static fn (Builder $query) => $query->where('organizacao_id', $organizationId))
            ->findOrFail($assetId);
        $this->assertAreaAccess($request, (int) $asset->area_id);
        $data = $request->validate($this->assetRules($organizationId));
        $this->assertAreaAccess($request, (int) $data['area_id']);
        $this->assertDomainBelongsToArea((int) $data['domain_id'], (int) $data['area_id'], $organizationId);
        $asset->update([
            'area_id' => $data['area_id'],
            'dominio_id' => $data['domain_id'],
            'nome' => $data['name'],
            'dados_pessoais' => $data['personal_data'],
            'tipo' => $data['type'],
            'criticidade' => $data['criticality'],
            'sensibilidade' => $data['sensitivity'],
            'finalidade' => $data['purpose'],
            'retencao' => $data['retention'],
            'base_legal' => $data['legal_basis'],
        ]);
        EventoAuditoria::record($request->user(), 'Atualizar', 'Dados', 'Ativo', $asset->id, 'Ativo atualizado: '.$asset->nome);

        return response()->json(['id' => $asset->id, 'name' => $asset->nome]);
    }

    public function destroyAsset(Request $request, int $assetId): JsonResponse
    {
        $organizationId = $this->organizationId($request);
        $asset = Ativo::query()
            ->whereHas('area', static fn (Builder $query) => $query->where('organizacao_id', $organizationId))
            ->findOrFail($assetId);
        $this->assertAreaAccess($request, (int) $asset->area_id);

        $name = $asset->nome;
        $asset->delete();
        EventoAuditoria::record($request->user(), 'Excluir', 'Dados', 'Ativo', $assetId, 'Ativo excluído: '.$name);

        return response()->json(null, 204);
    }

    private function assetRules(int $organizationId): array
    {
        return [
            'area_id' => [
                'required',
                'integer',
                Rule::exists('areas', 'id')->where('organizacao_id', $organizationId),
            ],
            'domain_id' => ['required', 'integer', 'exists:dominios,id'],
            'name' => ['required', 'string', 'max:255'],
            'personal_data' => ['required', 'boolean'],
            'type' => ['required', Rule::in(['Banco de Dados', 'Arquivo', 'Sistema', 'Documento', 'API'])],
            'criticality' => ['required', Rule::in(['Baixa', 'Media', 'Alta', 'Critica'])],
            'sensitivity' => ['required', Rule::in(['Publico', 'Interno', 'Confidencial', 'Sensivel'])],
            'purpose' => ['required', 'string', 'max:255'],
            'retention' => ['required', 'string', 'max:255'],
            'legal_basis' => ['required', 'string', 'max:255'],
        ];
    }

    private function assertDomainBelongsToArea(int $domainId, int $areaId, int $organizationId): void
    {
        $exists = Dominio::query()
            ->whereKey($domainId)
            ->where('area_id', $areaId)
            ->whereHas('area', static fn (Builder $query) => $query->where('organizacao_id', $organizationId))
            ->exists();
        abort_unless($exists, 422, 'O domínio selecionado não pertence à área informada.');
    }
}
