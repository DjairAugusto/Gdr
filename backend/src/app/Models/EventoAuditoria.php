<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['organizacao_id', 'user_id', 'acao', 'categoria', 'recurso', 'recurso_id', 'descricao'])]
class EventoAuditoria extends Model
{
    public $timestamps = false;

    protected $table = 'eventos_auditoria';

    protected function casts(): array
    {
        return ['created_at' => 'datetime'];
    }

    public function organizacao(): BelongsTo
    {
        return $this->belongsTo(Organizacao::class);
    }

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public static function record(
        User $user,
        string $action,
        string $category,
        string $resource,
        ?int $resourceId,
        string $description,
    ): self {
        return self::create([
            'organizacao_id' => $user->organizacao_id,
            'user_id' => $user->id,
            'acao' => $action,
            'categoria' => $category,
            'recurso' => $resource,
            'recurso_id' => $resourceId,
            'descricao' => $description,
        ]);
    }
}
