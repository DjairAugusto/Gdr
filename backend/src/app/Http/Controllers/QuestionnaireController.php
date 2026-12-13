<?php

namespace App\Http\Controllers;

use App\Models\Area;
use App\Models\Dimensao;
use App\Models\EventoAuditoria;
use App\Models\Pergunta;
use App\Models\Questionario;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class QuestionnaireController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $organizationId = $this->organizationId($request);
        $areas = $this->restrictToAssignedArea(
            Area::query()->where('organizacao_id', $organizationId),
            $request->user(),
        )
            ->orderBy('nome')
            ->get(['id', 'nome']);
        $dimensions = Dimensao::query()
            ->where('organizacao_id', $organizationId)
            ->orderBy('nome')
            ->get(['id', 'nome']);
        $questionnaires = Questionario::query()
            ->where('organizacao_id', $organizationId)
            ->whereIn('area_id', $areas->pluck('id'))
            ->with(['perguntas' => static fn ($query) => $query->where('ativo', true)->orderBy('ordem')])
            ->orderBy('nome')
            ->get();

        return response()->json([
            'areas' => $areas->map(static fn (Area $area): array => ['id' => $area->id, 'name' => $area->nome])->values(),
            'dimensions' => $dimensions->map(static fn (Dimensao $dimension): array => ['id' => $dimension->id, 'name' => $dimension->nome])->values(),
            'questionnaires' => $questionnaires->map(static fn (Questionario $questionnaire): array => [
                'id' => $questionnaire->id,
                'area_id' => $questionnaire->area_id,
                'name' => $questionnaire->nome,
                'questions' => $questionnaire->perguntas->map(static fn (Pergunta $question): array => [
                    'id' => $question->id,
                    'text' => $question->enunciado,
                    'required' => $question->obrigatoria,
                    'dimension_id' => $question->dimensao_id,
                ])->values(),
            ])->values(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $organizationId = $this->organizationId($request);
        $data = $this->validatedQuestions($request, $organizationId, true);
        $this->assertAreaAccess($request, (int) $data['area_id']);

        $questionnaire = DB::transaction(function () use ($data, $organizationId, $request): Questionario {
            $area = Area::query()
                ->where('organizacao_id', $organizationId)
                ->findOrFail($data['area_id']);
            $questionnaire = Questionario::create([
                'organizacao_id' => $organizationId,
                'area_id' => $area->id,
                'nome' => 'Questionário da área: '.$area->nome,
            ]);

            $this->syncQuestions($questionnaire, $data['questions']);
            EventoAuditoria::record(
                $request->user(),
                'Criar',
                'Questionários',
                'Questionario',
                $questionnaire->id,
                'Questionário criado para a área '.$area->nome.'.',
            );

            return $questionnaire;
        });

        return response()->json($this->serialize($questionnaire->load('perguntas')), 201);
    }

    public function update(Request $request, int $questionnaireId): JsonResponse
    {
        $organizationId = $this->organizationId($request);
        $questionnaire = Questionario::query()
            ->where('organizacao_id', $organizationId)
            ->findOrFail($questionnaireId);
        $this->assertAreaAccess($request, (int) $questionnaire->area_id);

        $data = $this->validatedQuestions($request, $organizationId, false);

        DB::transaction(function () use ($questionnaire, $data, $request): void {
            $this->syncQuestions($questionnaire, $data['questions']);
            EventoAuditoria::record(
                $request->user(),
                'Atualizar',
                'Questionários',
                'Questionario',
                $questionnaire->id,
                'Perguntas do questionário atualizadas.',
            );
        });

        return response()->json($this->serialize($questionnaire->load('perguntas')));
    }

    private function validatedQuestions(Request $request, int $organizationId, bool $includeArea): array
    {
        $rules = [
            'questions' => ['required', 'array'],
            'questions.*.id' => ['nullable', 'integer'],
            'questions.*.text' => ['required', 'string', 'max:280'],
            'questions.*.required' => ['required', 'boolean'],
            'questions.*.dimension_id' => [
                'required',
                'integer',
                Rule::exists('dimensoes', 'id')->where('organizacao_id', $organizationId),
            ],
        ];

        if ($includeArea) {
            $rules['area_id'] = [
                'required',
                'integer',
                Rule::exists('areas', 'id')->where('organizacao_id', $organizationId),
            ];
        }

        return $request->validate($rules);
    }

    private function syncQuestions(Questionario $questionnaire, array $questions): void
    {
        $submittedIds = collect($questions)
            ->pluck('id')
            ->filter(static fn ($id): bool => (int) $id > 0)
            ->map(static fn ($id): int => (int) $id);
        $existing = $questionnaire->perguntas()->where('ativo', true)->get();

        foreach ($existing->whereNotIn('id', $submittedIds) as $question) {
            $question->update(['ativo' => false]);
        }

        foreach ($questions as $position => $data) {
            $attributes = [
                'dimensao_id' => $data['dimension_id'],
                'enunciado' => $data['text'],
                'peso' => 1,
                'obrigatoria' => $data['required'],
                'ordem' => $position,
                'ativo' => true,
            ];

            if (isset($data['id']) && (int) $data['id'] > 0) {
                $question = $questionnaire->perguntas()->whereKey($data['id'])->firstOrFail();
                $question->update($attributes);
            } else {
                $questionnaire->perguntas()->create($attributes);
            }
        }
    }

    private function serialize(Questionario $questionnaire): array
    {
        return [
            'id' => $questionnaire->id,
            'area_id' => $questionnaire->area_id,
            'name' => $questionnaire->nome,
            'questions' => $questionnaire->perguntas->where('ativo', true)->sortBy('ordem')->values()->map(static fn (Pergunta $question): array => [
                'id' => $question->id,
                'text' => $question->enunciado,
                'required' => $question->obrigatoria,
                'dimension_id' => $question->dimensao_id,
            ]),
        ];
    }
}
