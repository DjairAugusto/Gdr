<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['user_id', 'area_id', 'responsavel', 'titulo', 'data_inicio', 'prazo', 'status', 'prioridade'])]
class Iniciativa extends Model
{
    protected function casts(): array
    {
        return [
            'prazo' => 'date',
            'data_inicio' => 'date',
        ];
    }

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function area(): BelongsTo
    {
        return $this->belongsTo(Area::class);
    }

    public function etapas(): HasMany
    {
        return $this->hasMany(Etapa::class);
    }

    public function dimensoes(): BelongsToMany
    {
        return $this->belongsToMany(Dimensao::class, 'dimensao_iniciativa');
    }
}
