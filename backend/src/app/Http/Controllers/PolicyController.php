<?php

namespace App\Http\Controllers;

use App\Models\EventoAuditoria;
use App\Models\Politica;
use App\Models\PoliticaVersao;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class PolicyController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $organizationId = $this->organizationId($request);
        $policies = Politica::query()
            ->whereHas('usuario', static fn (Builder $query) => $query->where('organizacao_id', $organizationId))
            ->with('usuario:id,name')
            ->orderByDesc('updated_at')
            ->get();

        return response()->json($policies->map(fn (Politica $policy): array => $this->serialize($policy)));
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validatePolicy($request);
        $filePath = $validated['attributes']['formato_conteudo'] === 'arquivo'
            ? $validated['file']?->store('policies/'.$this->organizationId($request), 'local')
            : null;
        $policy = DB::transaction(function () use ($validated, $filePath, $request): Politica {
            $policy = Politica::create([
                'user_id' => $request->user()->id,
                ...$validated['attributes'],
                'arquivo_path' => $filePath,
                'status' => 'Rascunho',
            ]);
            $policy->versoes()->create([
                'user_id' => $request->user()->id,
                'versao' => $policy->versao,
                'snapshot' => $this->snapshot($policy),
            ]);
            EventoAuditoria::record($request->user(), 'Criar', 'Políticas', 'Politica', $policy->id, 'Rascunho criado: '.$policy->nome);

            return $policy;
        });

        return response()->json($this->serialize($policy->load('usuario:id,name')), 201);
    }

    public function update(Request $request, int $policyId): JsonResponse
    {
        $policy = $this->findForOrganization($request, $policyId);
        abort_unless($policy->status === 'Rascunho', 409, 'Somente rascunhos podem ser editados.');
        $validated = $this->validatePolicy($request, $policy);
        $oldFilePath = $policy->arquivo_path;
        $newFilePath = $validated['attributes']['formato_conteudo'] === 'arquivo'
            ? $validated['file']?->store('policies/'.$policy->usuario->organizacao_id, 'local')
            : null;
        $attributes = $validated['attributes'];
        $attributes['arquivo_path'] = $attributes['formato_conteudo'] === 'texto'
            ? null
            : ($newFilePath ?? $oldFilePath);
        $policy->update($attributes);
        if ($newFilePath && $oldFilePath) {
            Storage::disk('local')->delete($oldFilePath);
        }
        EventoAuditoria::record($request->user(), 'Atualizar', 'Políticas', 'Politica', $policy->id, 'Rascunho atualizado: '.$policy->nome);

        return response()->json($this->serialize($policy->fresh()->load('usuario:id,name')));
    }

    public function sendForReview(Request $request, int $policyId): JsonResponse
    {
        $policy = $this->findForOrganization($request, $policyId);
        abort_unless($policy->status === 'Rascunho', 409, 'A política não está em rascunho.');
        $policy->update(['status' => 'Em Revisao']);
        EventoAuditoria::record($request->user(), 'Enviar para análise', 'Políticas', 'Politica', $policy->id, 'Política enviada para análise: '.$policy->nome);

        return response()->json($this->serialize($policy->fresh()->load('usuario:id,name')));
    }

    public function approve(Request $request, int $policyId): JsonResponse
    {
        $policy = $this->findForOrganization($request, $policyId);
        abort_unless($policy->status === 'Em Revisao', 409, 'A política não está em revisão.');

        if ($policy->aprovador_autorizado) {
            abort_unless(
                in_array($policy->aprovador_autorizado, [$request->user()->name, $request->user()->email], true),
                403,
                'Somente o aprovador indicado pode aprovar esta política.',
            );
        }

        DB::transaction(function () use ($policy, $request): void {
            $policy->update(['status' => 'Publicada']);
            $policy->versoes()->create([
                'user_id' => $request->user()->id,
                'versao' => $policy->versao,
                'snapshot' => $this->snapshot($policy->fresh()),
            ]);
            EventoAuditoria::record($request->user(), 'Aprovar', 'Políticas', 'Politica', $policy->id, 'Política publicada: '.$policy->nome);
        });

        return response()->json($this->serialize($policy->fresh()->load('usuario:id,name')));
    }

    public function returnForChanges(Request $request, int $policyId): JsonResponse
    {
        $policy = $this->findForOrganization($request, $policyId);
        abort_unless($policy->status === 'Em Revisao', 409, 'A política não está em revisão.');
        $data = $request->validate(['comment' => ['required', 'string', 'max:4000']]);
        $policy->update(['status' => 'Rascunho', 'observacao_revisao' => $data['comment']]);
        EventoAuditoria::record($request->user(), 'Devolver para ajustes', 'Políticas', 'Politica', $policy->id, 'Política devolvida para ajustes: '.$policy->nome);

        return response()->json($this->serialize($policy->fresh()->load('usuario:id,name')));
    }

    public function createVersion(Request $request, int $policyId): JsonResponse
    {
        $policy = $this->findForOrganization($request, $policyId);
        abort_unless(in_array($policy->status, ['Publicada', 'Obsoleta'], true), 409, 'Somente políticas publicadas podem gerar uma nova versão.');
        $data = $request->validate(['reason' => ['required', 'string', 'max:4000']]);

        DB::transaction(function () use ($policy, $request, $data): void {
            $policy->versoes()->firstOrCreate(
                ['versao' => $policy->versao],
                ['user_id' => $request->user()->id, 'snapshot' => $this->snapshot($policy)],
            );
            $policy->update([
                'versao' => $this->nextVersion($policy->versao),
                'status' => 'Rascunho',
                'observacao_revisao' => $data['reason'],
            ]);
            EventoAuditoria::record($request->user(), 'Criar nova versão', 'Políticas', 'Politica', $policy->id, 'Nova versão iniciada para: '.$policy->nome);
        });

        return response()->json($this->serialize($policy->fresh()->load('usuario:id,name')));
    }

    public function history(Request $request, int $policyId): JsonResponse
    {
        $policy = $this->findForOrganization($request, $policyId);
        $versions = $policy->versoes()->with('usuario:id,name')->orderByDesc('created_at')->get();

        return response()->json($versions->map(static fn (PoliticaVersao $version): array => [
            'id' => $version->id,
            'version' => $version->versao,
            'created_at' => $version->created_at?->toISOString(),
            'user' => $version->usuario?->name,
            'snapshot' => $version->snapshot,
        ]));
    }

    public function download(Request $request, int $policyId)
    {
        $policy = $this->findForOrganization($request, $policyId);
        abort_unless($policy->arquivo_path && Storage::disk('local')->exists($policy->arquivo_path), 404);

        return Storage::disk('local')->download($policy->arquivo_path);
    }

    private function findForOrganization(Request $request, int $policyId): Politica
    {
        return Politica::query()
            ->whereKey($policyId)
            ->whereHas('usuario', fn (Builder $query) => $query->where('organizacao_id', $this->organizationId($request)))
            ->firstOrFail();
    }

    private function validatePolicy(Request $request, ?Politica $existing = null): array
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'version' => ['required', 'string', 'max:50'],
            'description' => ['required', 'string', 'max:2000'],
            'objective' => ['required', 'string', 'max:4000'],
            'scope' => ['required', 'string', 'max:4000'],
            'responsible' => ['required', 'string', 'max:255'],
            'approver' => ['required', 'string', 'max:255'],
            'format' => ['required', Rule::in(['texto', 'arquivo'])],
            'content' => ['nullable', 'string', 'max:50000'],
            'document' => ['nullable', 'file', 'max:10240'],
        ]);

        if ($data['format'] === 'arquivo' && ! $request->file('document') && ! $existing?->arquivo_path) {
            throw ValidationException::withMessages([
                'document' => 'Anexe o documento para salvar a política neste formato.',
            ]);
        }

        return [
            'attributes' => [
                'nome' => $data['name'],
                'versao' => $data['version'],
                'descricao' => $data['description'],
                'objetivo' => $data['objective'],
                'escopo' => $data['scope'],
                'responsavel_documento' => $data['responsible'],
                'aprovador_autorizado' => $data['approver'],
                'formato_conteudo' => $data['format'],
                'conteudo_documento' => $data['format'] === 'texto' ? ($data['content'] ?? '') : null,
            ],
            'file' => $request->file('document'),
        ];
    }

    private function snapshot(Politica $policy): array
    {
        return $policy->only([
            'nome',
            'versao',
            'descricao',
            'objetivo',
            'escopo',
            'responsavel_documento',
            'aprovador_autorizado',
            'formato_conteudo',
            'conteudo_documento',
            'arquivo_path',
            'status',
        ]);
    }

    private function nextVersion(string $version): string
    {
        if (preg_match('/^(\\d+)\\.(\\d+)$/', $version, $matches)) {
            return $matches[1].'.'.((int) $matches[2] + 1);
        }

        return $version.'.1';
    }

    private function serialize(Politica $policy): array
    {
        return [
            'id' => $policy->id,
            'name' => $policy->nome,
            'version' => $policy->versao,
            'description' => $policy->descricao,
            'objective' => $policy->objetivo,
            'scope' => $policy->escopo,
            'responsible' => $policy->responsavel_documento,
            'approver' => $policy->aprovador_autorizado,
            'format' => $policy->formato_conteudo,
            'content' => $policy->formato_conteudo === 'texto' ? $policy->conteudo_documento : null,
            'has_file' => (bool) $policy->arquivo_path,
            'review_comment' => $policy->observacao_revisao,
            'status' => $policy->status,
            'author' => $policy->usuario?->name,
            'updated_at' => $policy->updated_at?->toISOString(),
        ];
    }
}
