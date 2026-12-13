<?php

namespace App\Http\Controllers;

use App\Models\EventoAuditoria;
use App\Models\Iniciativa;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class InitiativeController extends Controller
{
    private const STATUSES = [
        'Planejada' => 'Planejada',
        'Em andamento' => 'Em Andamento',
        'Em Andamento' => 'Em Andamento',
        'Concluída' => 'Concluida',
        'Concluida' => 'Concluida',
        'Cancelada' => 'Cancelada',
    ];

    public function index(Request $request): JsonResponse
    {
        $organizationId = $this->organizationId($request);
        $initiatives = $this->restrictToAssignedArea(
            Iniciativa::query()
                ->whereHas('usuario', static fn (Builder $query) => $query->where('organizacao_id', $organizationId)),
            $request->user(),
        )
            ->with(['area:id,nome', 'usuario:id,name', 'etapas:id,iniciativa_id,descricao,status'])
            ->orderByDesc('updated_at')
            ->get();

        return response()->json($initiatives->map(fn (Iniciativa $initiative): array => $this->serialize($initiative)));
    }

    public function store(Request $request): JsonResponse
    {
        $organizationId = $this->organizationId($request);
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'owner' => ['required', 'string', 'max:255'],
            'area_id' => [
                'required',
                'integer',
                Rule::exists('areas', 'id')->where('organizacao_id', $organizationId),
            ],
            'start' => ['required', 'date'],
            'end' => ['required', 'date', 'after_or_equal:start'],
            'status' => ['required', Rule::in(array_keys(self::STATUSES))],
            'tasks' => ['present', 'array'],
            'tasks.*' => ['required', 'string', 'max:255'],
        ]);
        $this->assertAreaAccess($request, (int) $data['area_id']);

        $initiative = DB::transaction(function () use ($data, $request): Iniciativa {
            $initiative = Iniciativa::create([
                'user_id' => $request->user()->id,
                'area_id' => $data['area_id'],
                'responsavel' => $data['owner'],
                'titulo' => $data['title'],
                'data_inicio' => $data['start'],
                'prazo' => $data['end'],
                'status' => self::STATUSES[$data['status']],
                'prioridade' => 'Media',
            ]);

            foreach ($data['tasks'] as $description) {
                $initiative->etapas()->create([
                    'descricao' => $description,
                    'status' => 'Pendente',
                ]);
            }

            EventoAuditoria::record(
                $request->user(),
                'Criar',
                'Iniciativas',
                'Iniciativa',
                $initiative->id,
                'Iniciativa criada: '.$initiative->titulo,
            );

            return $initiative->load(['area:id,nome', 'usuario:id,name', 'etapas:id,iniciativa_id,descricao,status']);
        });

        return response()->json($this->serialize($initiative), 201);
    }

    public function update(Request $request, int $initiativeId): JsonResponse
    {
        $organizationId = $this->organizationId($request);
        $initiative = Iniciativa::query()
            ->whereKey($initiativeId)
            ->whereHas('usuario', static fn (Builder $query) => $query->where('organizacao_id', $organizationId))
            ->firstOrFail();
        $this->assertAreaAccess($request, (int) $initiative->area_id);

        $data = $request->validate([
            'status' => ['required', Rule::in(array_keys(self::STATUSES))],
        ]);

        $initiative->update(['status' => self::STATUSES[$data['status']]]);
        EventoAuditoria::record(
            $request->user(),
            'Atualizar',
            'Iniciativas',
            'Iniciativa',
            $initiative->id,
            'Status da iniciativa atualizado para '.$data['status'].'.',
        );

        return response()->json($this->serialize($initiative->load(['area:id,nome', 'usuario:id,name', 'etapas:id,iniciativa_id,descricao,status'])));
    }

    private function serialize(Iniciativa $initiative): array
    {
        $displayStatus = match ($initiative->status) {
            'Em Andamento' => 'Em andamento',
            'Concluida' => 'Concluída',
            default => $initiative->status,
        };

        return [
            'id' => $initiative->id,
            'title' => $initiative->titulo,
            'owner' => $initiative->responsavel ?? $initiative->usuario?->name ?? 'Não definido',
            'area_id' => $initiative->area_id,
            'area' => $initiative->area?->nome ?? 'Não definida',
            'status' => $displayStatus,
            'start' => $initiative->data_inicio?->toDateString(),
            'end' => $initiative->prazo?->toDateString(),
            'tasks' => $initiative->etapas->pluck('descricao')->values(),
        ];
    }
}
