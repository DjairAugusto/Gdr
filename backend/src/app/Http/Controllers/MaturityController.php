<?php

namespace App\Http\Controllers;

use App\Models\Area;
use App\Models\Dimensao;
use App\Models\EventoAuditoria;
use App\Models\Maturidade;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class MaturityController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $organizationId = $this->organizationId($request);
        $areas = $this->restrictToAssignedArea(
            Area::query()->where('organizacao_id', $organizationId),
            $request->user(),
        )
            ->with('usuario:id,name')
            ->orderBy('nome')
            ->get(['id', 'organizacao_id', 'user_id', 'nome']);
        $dimensions = Dimensao::query()
            ->where('organizacao_id', $organizationId)
            ->orderBy('id')
            ->get(['id', 'nome', 'pergunta']);
        $assessments = Maturidade::query()
            ->where('organizacao_id', $organizationId)
            ->whereIn('area_id', $areas->pluck('id'))
            ->whereIn('dimensao_id', $dimensions->pluck('id'))
            ->get(['id', 'area_id', 'dimensao_id', 'valor', 'updated_at']);

        return response()->json([
            'areas' => $areas->map(static function (Area $area) use ($assessments): array {
                $records = $assessments->where('area_id', $area->id);

                return [
                    'id' => $area->id,
                    'name' => $area->nome,
                    'owner' => $area->usuario?->name,
                    'score' => $records->isEmpty() ? null : round((float) $records->avg('valor'), 1),
                    'evaluated_at' => $records->max('updated_at')?->toISOString(),
                ];
            })->values(),
            'dimensions' => $dimensions->map(static fn (Dimensao $dimension): array => [
                'id' => $dimension->id,
                'name' => $dimension->nome,
                'question' => $dimension->pergunta,
            ])->values(),
            'assessments' => $assessments->map(static fn (Maturidade $assessment): array => [
                'area_id' => $assessment->area_id,
                'dimension_id' => $assessment->dimensao_id,
                'value' => $assessment->valor,
            ])->values(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $organizationId = $this->organizationId($request);
        $data = $request->validate([
            'area_id' => [
                'required',
                'integer',
                Rule::exists('areas', 'id')->where('organizacao_id', $organizationId),
            ],
            'answers' => ['required', 'array', 'min:1'],
            'answers.*.dimension_id' => [
                'required',
                'integer',
                'distinct',
                Rule::exists('dimensoes', 'id')->where('organizacao_id', $organizationId),
            ],
            'answers.*.value' => ['required', 'integer', 'between:1,5'],
        ]);
        $this->assertAreaAccess($request, (int) $data['area_id']);

        DB::transaction(function () use ($data, $organizationId, $request): void {
            foreach ($data['answers'] as $answer) {
                Maturidade::updateOrCreate(
                    [
                        'organizacao_id' => $organizationId,
                        'area_id' => $data['area_id'],
                        'dimensao_id' => $answer['dimension_id'],
                    ],
                    [
                        'valor' => $answer['value'],
                        'user_id' => $request->user()->id,
                    ],
                );
            }

            EventoAuditoria::record(
                $request->user(),
                'Registrar',
                'Maturidade',
                'Area',
                (int) $data['area_id'],
                'Avaliação de maturidade registrada para '.count($data['answers']).' dimensões.',
            );
        });

        return $this->index($request);
    }
}
