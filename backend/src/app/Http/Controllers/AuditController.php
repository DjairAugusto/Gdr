<?php

namespace App\Http\Controllers;

use App\Models\EventoAuditoria;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuditController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $organizationId = $this->organizationId($request);
        $category = $request->string('category')->toString();
        $query = EventoAuditoria::query()
            ->where('organizacao_id', $organizationId)
            ->with('usuario:id,name');

        if ($category !== '' && $category !== 'Todas') {
            $query->where('categoria', $category);
        }

        if ($request->filled('search')) {
            $search = '%'.$request->string('search')->toString().'%';
            $query->where(static function ($builder) use ($search): void {
                $builder->where('acao', 'like', $search)
                    ->orWhere('descricao', 'like', $search)
                    ->orWhere('recurso', 'like', $search)
                    ->orWhereHas('usuario', static fn ($userQuery) => $userQuery->where('name', 'like', $search));
            });
        }

        $records = $query->orderByDesc('created_at')->paginate(50);

        return response()->json([
            'categories' => EventoAuditoria::query()
                ->where('organizacao_id', $organizationId)
                ->distinct()
                ->orderBy('categoria')
                ->pluck('categoria')
                ->values(),
            'data' => $records->getCollection()->map(static fn (EventoAuditoria $event): array => [
                'id' => $event->id,
                'date' => $event->created_at?->toISOString(),
                'user' => $event->usuario?->name ?? 'Usuário removido',
                'action' => $event->acao,
                'target' => $event->descricao,
                'category' => $event->categoria,
            ])->values(),
            'current_page' => $records->currentPage(),
            'last_page' => $records->lastPage(),
            'total' => $records->total(),
        ]);
    }
}
