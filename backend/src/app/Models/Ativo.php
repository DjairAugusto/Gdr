<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

#[Fillable([
    'area_id',
    'dominio_id',
    'user_id',
    'nome',
    'dados_pessoais',
    'criticidade',
    'sensibilidade',
    'tipo',
    'finalidade',
    'retencao',
    'base_legal',
])]
class Ativo extends Model
{
    protected function casts(): array
    {
        return ['dados_pessoais' => 'boolean'];
    }

    public function area(): BelongsTo
    {
        return $this->belongsTo(Area::class);
    }

    public function dominio(): BelongsTo
    {
        return $this->belongsTo(Dominio::class);
    }

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function incidentes(): BelongsToMany
    {
        return $this->belongsToMany(Incidente::class, 'incidente_ativo');
    }

    public function interopera(): BelongsToMany
    {
        return $this->belongsToMany(Ativo::class, 'interopera_ativo', 'ativo_origem_id', 'ativo_destino_id');
    }
}
